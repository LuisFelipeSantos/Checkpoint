const projects = [
  {
    name: 'CenaPlanner',
    url: 'https://gunkapwbmiibuxtygxwo.supabase.co',
    key: 'sb_publishable_WFzaLYixgAhuED26PQAZAA_9XJbFD5U',
  },
  {
    name: 'TaskGamer',
    url: 'https://nzekzgyerzpuyufyrtxv.supabase.co',
    key: 'sb_publishable_Ic9KsrHB7A6FXy5QnIfCTw_lmbKg6D_',
  },
];

async function ping(project) {
  const response = await fetch(`${project.url}/rest/v1/rpc/activity_ping`, {
    method: 'POST',
    headers: {
      apikey: project.key,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: '{}',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || (await response.text()).trim() !== 'true') {
    throw new Error(`${project.name} activity check failed: HTTP ${response.status}`);
  }
  console.log(`${project.name} activity check succeeded`);
}

export default {
  async fetch() {
    return new Response('Not found', { status: 404 });
  },
  async scheduled(_event, _env, ctx) {
    ctx.waitUntil(Promise.all(projects.map(ping)));
  },
};
