const day = '2026-06-10T09:00:00Z';

const copy = {
  en: {
    space: 'Lantern Lab', prompt: 'Prepare a launch brief for Lantern Lab and ask a reviewer to check it.',
    history: 'For launch briefs, please keep the draft to one page.',
    prior: 'Saved your launch brief preference.',
    memory: '**Launch briefs** · Keep the draft to one page.', extra: 'Put action items first.',
    reply: 'I’ve started the launch brief and asked another assistant to check it. The template includes an appendix, so I need your call on the length.',
    conflict: 'Length preference conflict', question: 'Include the appendix?',
    keep: 'Keep the brief to one page', alternate: 'Include a separate appendix',
    confirmed: 'One page confirmed',
    titles: ['Launch brief', 'Design notes', 'Review checklist', 'Visual language', 'Accessibility', 'Release notes', 'Content map', 'Prototype', 'Weekly notes', 'Project brief', 'Writing style', 'Interview notes', 'Launch checklist', 'Meeting recap', 'Feedback', 'Next steps'],
    summary: 'The release brief ties together the prototype, design notes and accessibility review.',
    note: '## Scope\n\nSummarize the prototype and link to the [[lantern/design-notes|design notes]].\n\n## Release criteria\n\n- Review labels, focus order and contrast.\n- Verify the preview at narrow and wide widths.\n\n## Handoff\n\nThe reviewer records findings in the release checklist.\n\n## Sign-off\n\nPublish the brief after the review and link the final preview in the release notes.',
    source: 'Launch planning conversation', relation: 'References', timeline: 'Recorded prototype review criteria.',
    design: 'Design the launch overview', code: 'Build the launch preview', review: 'Read-only release review',
    done: 'The layout and content map are ready for implementation.',
    progress: 'Checking the preview against the design notes',
    read: 'Read the design notes', build: 'Render the launch preview', output: 'Preview rendered at 390px and 1440px.',
    queuedFollow: 'Include the preview URL.', follow: 'Check keyboard focus too.', report: 'Design handoff', reportBody: '## Review results\n\nThe design covers the launch overview, empty states and keyboard focus.',
  },
  zh: {
    space: '灯塔工坊', prompt: '为灯塔工坊准备一份发布简报，并派审阅者检查。',
    history: '以后写发布简报，请把初稿控制在一页。',
    prior: '已记下你的简报偏好。',
    memory: '**发布简报** · 初稿控制在一页。', extra: '把行动项放在最前面。',
    reply: '已开始整理发布简报，并请另一位助手帮忙看看。模板带有附录，需要你确认篇幅。',
    conflict: '篇幅偏好冲突', question: '这次要如何处理附录？',
    keep: '保持一页简报', alternate: '另附一份附录',
    confirmed: '已确认使用一页简报',
    titles: ['发布简报', '设计笔记', '评审清单', '视觉语言', '无障碍', '发布说明', '内容地图', '交互原型', '每周笔记', '项目简报', '写作习惯', '访谈笔记', '发布清单', '会议回顾', '反馈', '下一步'],
    summary: '这份发布简报串联交互原型、设计笔记和无障碍评审。',
    note: '## 发布范围\n\n概述交互原型，并链接到 [[lantern/design-notes|设计笔记]]。\n\n## 发布标准\n\n- 核对标签、焦点顺序和对比度。\n- 在窄屏和宽屏检查预览。\n\n## 交接约定\n\n由评审者把发现写入发布清单。\n\n## 发布确认\n\n评审通过后发布简报，并在发布说明中链接最终预览。',
    source: '发布策划会话', relation: '参考', timeline: '已记录原型评审标准。',
    design: '设计发布概览', code: '实现发布预览', review: '只读发布评审',
    done: '布局和内容地图已交接给实现任务。',
    progress: '按设计笔记核对发布预览',
    read: '读取设计笔记', build: '生成发布预览', output: '预览已在 390px 和 1440px 宽度生成。',
    queuedFollow: '附上预览地址。', follow: '也检查一下键盘焦点。', report: '设计交接报告', reportBody: '## 评审结果\n\n设计覆盖发布概览、空状态与键盘焦点。',
  },
};

export function demoFixture(lang, scene, { poster = false, decisionCard = false } = {}) {
  const t = copy[lang];
  const settings = { ui_locale: lang === 'zh' ? 'zh-CN' : 'en', reply_language: lang === 'zh' ? 'zh-CN' : 'en', main_provider: 'claude' };
  const stats = { model: 'claude-sonnet-4.6', models: { claude: 'claude-sonnet-4.6', codex: 'gpt-5.4', agy: 'gemini-3.1-pro' }, settings, usage: {} };
  const turn = (id, content, reply, extra = {}) => ({ id, content, reply, created_at: day, archived: 0, filed: 0, ...extra });
  const history = turn(1, t.history, t.prior);
  let messages = [history];
  const decision = { title: t.conflict, status: 'pending', questions: [{ id: 'length', prompt: t.question,
    options: [{ id: 'keep', label: t.keep, recommended: true }, { id: 'appendix', label: t.alternate }] }] };
  const filename = 'subtask-11-attempt-1-report.md';
  const tasks = [
    { id: 11, status: 'done', title: t.design, target_provider: 'claude', target_model: stats.models.claude,
      result: t.done, report_path: filename, report_chars: t.reportBody.length, step_count: 2, finished_at: day },
    { id: 12, status: 'running', title: t.code, target_provider: 'codex', target_model: stats.models.codex,
      depends_on_json: '[11]', dependency_mode: 'pipeline', progress: t.progress, step_count: 2 },
    { id: 13, status: 'queued', title: t.review, delivery_mode: 'callback', target_provider: 'agy', target_model: stats.models.agy,
      depends_on_json: '[12]', dependency_mode: 'pipeline' },
  ].map(task => ({ message_id: scene === 'main-chat' && !poster ? 2 : 1, attempt: 1, tokens: 0, pipeline_key: 'lantern-launch', created_at: day,
    started_at: task.status === 'queued' ? null : new Date(Date.now() - 90_000).toISOString(), ...task }));
  const steps = [t.read, t.build].map((title, i) => ({ attempt: 1, seq: i + 1, created_at: day, status: null,
    kind: i ? 'command' : 'file_read', step_status: 'done', title, output_preview: i ? t.output : 'design-notes.md', duration_ms: i ? 860 : 120 }));
  const memoryEntries = [
    { text: t.memory, line_no: 1, source_type: 'user_chat', source_excerpt: t.history, source_message_id: 1, message_available: true },
    { text: t.extra, line_no: 2, source_type: 'user_edit' },
  ];
  const space = { slug: 'lantern', name: t.space, page_count: t.titles.length };
  const edges = [[1, 2], [1, 3], [1, 6], [1, 8], [2, 4], [2, 8], [2, 7], [3, 5], [5, 8], [6, 7], [4, 7], [3, 9], [2, 10], [1, 11], [8, 12], [4, 13], [6, 14], [2, 15], [1, 16], [12, 15], [14, 16], [7, 9]]
    .map(([source, target]) => ({ source, target, kind: 'wikilink', relation: 'references', relation_label: t.relation }));
  const pages = t.titles.map((title, i) => ({
    id: i + 1, title, slug: i === 1 ? 'design-notes' : `lantern-${i + 1}`, space_slug: space.slug, space_name: space.name,
    updated_at: day, summary: i === 0 ? t.summary : title, degree: edges.filter(edge => [edge.source, edge.target].includes(i + 1)).length,
    conclusions: t.note, entities: [t.space], sources: [{ label: t.source, message_id: 1 }],
    timeline: [{ at: day, kind: 'auto_append', delta: t.timeline }],
    links: edges.filter(edge => edge.source === i + 1).map(({ target }) => ({ id: target, title: t.titles[target - 1], relation_label: t.relation })),
    backlinks: [],
  }));
  const followups = [];
  const requests = [];
  let liveTasks = poster || scene === 'pipeline-board' ? tasks : [];
  if (poster || scene === 'pipeline-board') messages = [turn(1, t.prompt, t.reply, { subtasks: tasks, decision: decisionCard ? decision : undefined,
    memory_refs: memoryEntries.map(({ text, source_message_id }) => ({ kind: 'behavior', text, source_message_id })),
    })];

  function handle(path, method, body) {
    if (path === '/api/chat/send' && method === 'POST') {
      requests.push(body);
      if (body.decision_reply) {
        const resolved = { ...messages[1], decision: { ...decision, status: 'resolved', resolution: { ...body.decision_reply, summary: t.confirmed } } };
        messages = [history, resolved];
        return { turn: { ...resolved, resolved_decision_turn: resolved } };
      }
      liveTasks = tasks;
      const next = turn(2, body.text, t.reply, { subtasks: liveTasks,
        memory_refs: memoryEntries.map(({ text, source_message_id }) => ({ kind: 'behavior', text, source_message_id })) });
      messages = [history, next];
      return { turn: next };
    }
    if (path === '/api/subtasks/12/messages' && method === 'POST') {
      requests.push(body);
      followups.push({ id: 21 + followups.length, subtask_id: 12, turn_seq: 1 + followups.length,
        role: 'user', source: 'drawer', ...body, status: body.mode === 'queue' ? 'pending' : 'processing', created_at: day });
      return {};
    }
    const task = path.match(/^\/api\/subtasks\/(\d+)(?:\/(execution|report))?$/);
    if (task) {
      const record = tasks.find(item => item.id === Number(task[1]));
      if (task[2] === 'report') return { id: record.id, title: t.report, filename, chars: t.reportBody.length, content: t.reportBody };
      return task[2] === 'execution' ? { ...record, steps, messages: followups } : record;
    }
    const wiki = path.match(/^\/api\/wiki\/(\d+)$/);
    if (wiki) return pages[Number(wiki[1]) - 1];
    return {
      '/api/messages': { ...stats, messages }, '/api/messages/1': history,
      '/api/chat/stats': stats, '/api/settings': settings, '/api/tasks': [],
      '/api/spaces': [space], '/api/plugins': { items: [], available: [] },
      '/api/briefing': { cards: [] }, '/api/subtasks/events': [], '/api/wiki/lint': { issues: [] },
      '/api/subtasks': { items: liveTasks, routes: Object.fromEntries(Object.entries(stats.models).map(([provider, model]) => [provider, [model]])), cursor: 0 },
      '/api/memory/behavior': { kind: 'behavior', entries: memoryEntries, content: memoryEntries.map(item => '- ' + item.text).join('\n') },
      '/api/wiki': pages, '/api/wiki/graph': { nodes: pages, edges, spaces: [{ ...space, count: pages.length }] },
    }[path] ?? { items: [] };
  }

  function revealDecision() {
    messages[1] = { ...messages[1], decision };
    return { type: 'chat_meta', id: 2, decision };
  }

  return { t, handle, requests, revealDecision };
}
