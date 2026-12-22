import {
  DEMO_CLAIMS,
  DEMO_ITEMS,
  DEMO_NOTIFICATIONS,
  DEMO_USERS,
} from '../data/demoData';

const DEMO_KEY = 'lf_demo_mode';
const DEMO_ROLE_KEY = 'lf_demo_role';

export function isDemoMode() {
  return localStorage.getItem(DEMO_KEY) === 'true';
}

export function getDemoRole() {
  return localStorage.getItem(DEMO_ROLE_KEY) || 'admin';
}

export function enableDemoMode(role = 'admin') {
  localStorage.setItem(DEMO_KEY, 'true');
  localStorage.setItem(DEMO_ROLE_KEY, role);
}

export function disableDemoMode() {
  localStorage.removeItem(DEMO_KEY);
  localStorage.removeItem(DEMO_ROLE_KEY);
}

export function getDemoUser() {
  const role = getDemoRole();
  return role === 'admin' ? DEMO_USERS[2] : DEMO_USERS[0];
}

// In-memory mutable demo store for the current browser session
const store = {
  items: DEMO_ITEMS.map((i) => ({ ...i })),
  claims: DEMO_CLAIMS.map((c) => ({ ...c })),
  notifications: DEMO_NOTIFICATIONS.map((n) => ({ ...n })),
  users: DEMO_USERS.map((u) => ({ ...u })),
};

export function handleDemoRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [pathname, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const currentUser = getDemoUser();

  if (pathname === '/api/auth/me') {
    return { user: currentUser };
  }
  if (pathname === '/api/auth/logout') {
    return { message: 'Logged out.' };
  }
  if (pathname === '/api/users/profile' && method === 'PUT') {
    Object.assign(currentUser, {
      name: body.name || currentUser.name,
      rollNumber: body.rollNumber ?? currentUser.rollNumber,
      phone: body.phone ?? currentUser.phone,
    });
    return { user: { ...currentUser } };
  }

  // Items
  if (pathname === '/api/items' && method === 'GET') {
    let list = [...store.items];
    const q = (params.get('q') || '').trim().toLowerCase();
    const type = params.get('type') || '';
    const category = params.get('category') || '';
    const location = params.get('location') || '';
    const date = params.get('date') || '';

    if (q) {
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }
    if (type) list = list.filter((i) => i.type === type);
    if (category) list = list.filter((i) => i.category === category);
    if (location) list = list.filter((i) => i.location === location);
    if (date) list = list.filter((i) => i.date === date);

    const limit = Number(params.get('limit')) || 12;
    const page = Number(params.get('page')) || 1;
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const paged = list.slice((page - 1) * limit, page * limit);
    return { items: paged, total, page, totalPages };
  }

  if (pathname === '/api/items/my' && method === 'GET') {
    const mine = store.items.filter((i) => i.postedBy?._id === currentUser._id);
    return {
      items: mine.map((i) => ({
        ...i,
        pendingClaims: store.claims.filter((c) => c.item?._id === i._id && c.status === 'pending').length,
      })),
    };
  }

  if (pathname === '/api/items' && method === 'POST') {
    const newItem = {
      _id: `demo-item-${Date.now()}`,
      ...body,
      hasPhoto: Boolean(body.photo),
      status: 'open',
      postedBy: currentUser,
      createdAt: new Date().toISOString(),
    };
    store.items.unshift(newItem);
    return { item: newItem };
  }

  if (pathname.startsWith('/api/items/') && method === 'GET') {
    const id = pathname.split('/')[3];
    const item = store.items.find((i) => i._id === id);
    if (!item) throw new Error('Item not found.');
    const myClaim = store.claims.find(
      (c) => c.item?._id === id && c.claimant?._id === currentUser._id
    );
    return { item, myClaim: myClaim || null };
  }

  if (pathname.endsWith('/handover') && pathname.startsWith('/api/items/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const item = store.items.find((i) => i._id === id);
    if (item) item.status = 'handed_over';
    return { item };
  }

  if (pathname.startsWith('/api/items/') && method === 'DELETE') {
    const id = pathname.split('/')[3];
    store.items = store.items.filter((i) => i._id !== id);
    return { message: 'Item deleted.' };
  }

  // Claims
  if (pathname === '/api/claims' && method === 'POST') {
    const item = store.items.find((i) => i._id === body.itemId);
    const newClaim = {
      _id: `demo-claim-${Date.now()}`,
      item,
      claimant: currentUser,
      answer: body.answer,
      note: body.note || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.claims.unshift(newClaim);
    return { claim: newClaim };
  }

  if (pathname === '/api/claims/mine' && method === 'GET') {
    return {
      claims: store.claims.filter((c) => c.claimant?._id === currentUser._id),
    };
  }

  if (pathname.startsWith('/api/claims/item/') && method === 'GET') {
    const itemId = pathname.split('/')[4];
    return {
      claims: store.claims.filter((c) => c.item?._id === itemId),
    };
  }

  if (pathname.endsWith('/decision') && pathname.startsWith('/api/claims/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const claim = store.claims.find((c) => c._id === id);
    if (claim) {
      claim.status = body.decision;
      if (body.decision === 'approved' && claim.item) {
        claim.item.status = 'claimed';
      }
    }
    return { claim, itemStatus: claim?.item?.status || 'open' };
  }

  if (pathname.endsWith('/handover') && pathname.startsWith('/api/claims/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const claim = store.claims.find((c) => c._id === id);
    if (claim) {
      claim.status = 'handed_over';
      if (claim.item) claim.item.status = 'handed_over';
    }
    return { claim, itemStatus: 'handed_over' };
  }

  // Notifications
  if (pathname === '/api/notifications' && method === 'GET') {
    const unreadCount = store.notifications.filter((n) => !n.read).length;
    return { notifications: store.notifications, unreadCount };
  }

  if (pathname === '/api/notifications/read-all' && method === 'PATCH') {
    store.notifications.forEach((n) => {
      n.read = true;
    });
    return { message: 'All marked as read.' };
  }

  if (pathname.endsWith('/read') && pathname.startsWith('/api/notifications/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const notif = store.notifications.find((n) => n._id === id);
    if (notif) notif.read = true;
    return { notification: notif };
  }

  // Admin
  if (pathname === '/api/admin/overview' && method === 'GET') {
    return {
      stats: {
        totalUsers: store.users.length,
        totalItems: store.items.length,
        unclaimedItems: store.items.filter((i) => i.status === 'open').length,
        claimedItems: store.items.filter((i) => i.status === 'claimed').length,
        handedOverItems: store.items.filter((i) => i.status === 'handed_over').length,
        pendingClaims: store.claims.filter((c) => c.status === 'pending').length,
      },
    };
  }
  if (pathname === '/api/admin/items' && method === 'GET') {
    return { items: store.items };
  }
  if (pathname === '/api/admin/users' && method === 'GET') {
    return { users: store.users };
  }
  if (pathname === '/api/admin/claims' && method === 'GET') {
    return { claims: store.claims };
  }
  if (pathname.startsWith('/api/admin/items/') && method === 'DELETE') {
    const id = pathname.split('/')[4];
    store.items = store.items.filter((i) => i._id !== id);
    return { message: 'Removed.' };
  }
  if (pathname.endsWith('/block') && pathname.startsWith('/api/admin/users/') && method === 'PATCH') {
    const id = pathname.split('/')[4];
    const u = store.users.find((x) => x._id === id);
    if (u) u.isBlocked = !u.isBlocked;
    return { user: u };
  }
  if (pathname.startsWith('/api/admin/users/') && method === 'DELETE') {
    const id = pathname.split('/')[4];
    store.users = store.users.filter((x) => x._id !== id);
    return { message: 'Deleted.' };
  }

  return {};
}
