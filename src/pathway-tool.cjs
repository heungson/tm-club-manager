const { createServer } = require('node:http');
const { randomBytes } = require('node:crypto');
const { createInterface } = require('node:readline');

const tool = {
  name: 'read_toastmasters_pathways',
  description: 'Read the signed-in member’s Base Camp paths, project progress labels, or links to project and evaluation resources using the club app browser. Start with list_paths if the path name is unknown.',
  inputSchema: { type: 'object', properties: { operation: { type: 'string', enum: ['list_paths', 'read_progress', 'find_resources'] }, path: { type: 'string' }, project: { type: 'string' } }, required: ['operation'], additionalProperties: false },
};

const clubTool = {
  name: 'club_workspace',
  description: 'Read club records or apply explicit user requests. Use list_meetings, roster, meeting or speeches to find exact ids first. For edits send only changed fields. Use meetingId for meetings, id for agenda items, members or scripts. Use memberId for role assignment. Add agenda items with type, move using position (1-based). Use new_meeting with number, date, theme. Saving a member needs name, type and status. Saving a speech needs title. Omit id only for creation. Use kakao_rooms to list KakaoTalk titles. Use add_kakao_rooms or remove_kakao_rooms with rooms containing ONLY the exact requested titles. Use save_kakao_rooms for explicit full list replacement. These settings never read chat content.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['operation'],
    properties: {
      operation: { type: 'string', enum: ['list_meetings','roster','meeting','speeches','speech','new_meeting','edit_meeting','assign_role','add_item','edit_item','remove_item','save_member','save_speech','kakao_rooms','save_kakao_rooms','add_kakao_rooms','remove_kakao_rooms'] },
      ...Object.fromEntries('meetingId id role memberId title type project duration notes questions plannedMinutes ownerId evaluatorId name status joined text number date theme plannedStart targetEnd word quote question event'.split(' ').map(key => [key, { type: 'string' }])),
      rooms: { type: 'array', items: { type: 'string' } },
      included: { type: 'boolean' }, position: { type: 'integer', minimum: 1 },
    },
  },
};

async function serve(run) {
  const secret = randomBytes(32).toString('base64url');
  const server = createServer(async (request, response) => {
    if (request.method !== 'POST' || request.url !== '/lookup' || request.headers.authorization !== `Bearer ${secret}`) {
      response.writeHead(404).end();
      return;
    }
    try {
      let input = '';
      for await (const chunk of request) {
        input += chunk.toString();
        if (input.length > 100000) throw new Error('Club request is too large.');
      }
      const result = await run(JSON.parse(input));
      response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ result }));
    } catch (error) {
      response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: error.message }));
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return { endpoint: `http://127.0.0.1:${server.address().port}/lookup`, secret, close: () => { server.close(); server.closeAllConnections(); } };
}

function mcp() {
  const endpoint = process.env.TM_PATHWAYS_ENDPOINT;
  const secret = process.env.TM_PATHWAYS_SECRET;
  const lines = createInterface({ input: process.stdin });
  const respond = (id, result) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`);
  lines.on('line', async line => {
    let request;
    try { request = JSON.parse(line); } catch { return; }
    if (request.id === undefined) return;
    if (request.method === 'initialize') return respond(request.id, { protocolVersion: request.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'toastmasters-pathways', version: '0.1.0' } });
    if (request.method === 'tools/list') return respond(request.id, { tools: [{ ...tool, annotations: { readOnlyHint: true } }, clubTool] });
    if (request.method === 'ping') return respond(request.id, {});
    if (request.method !== 'tools/call' || ![tool.name, clubTool.name].includes(request.params?.name)) {
      process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: request.id, error: { code: -32601, message: 'Unknown method or tool.' } })}\n`);
      return;
    }
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: request.params.name, args: request.params.arguments }), signal: AbortSignal.timeout(120000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      respond(request.id, { content: [{ type: 'text', text: JSON.stringify(result.result) }] });
    } catch (error) { respond(request.id, { isError: true, content: [{ type: 'text', text: error.message }] }); }
  });
}

if (require.main === module) mcp();
module.exports = { tool, clubTool, serve };
