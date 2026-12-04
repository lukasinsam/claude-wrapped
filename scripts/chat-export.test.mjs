// node --test scripts/chat-export.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { scanGptExport } from './chat-export.mjs';

const at = (h, min) => new Date(2026, 4, 3, h, min).getTime() / 1000;
const msg = (role, text, t, extra = {}) => ({ message: { author: { role }, create_time: t, content: { content_type: 'text', parts: [text] }, metadata: {}, ...extra } });

test('ChatGPT export: split files, branches and hidden nodes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpt-'));
  fs.writeFileSync(path.join(dir, 'conversations-000.json'), JSON.stringify([
    {}, // a deleted chat
    { title: 'a', create_time: at(9, 0), mapping: {
      root: { message: null },
      sys: msg('system', 'be nice', at(9, 0)),
      u1: msg('user', 'hello please', at(9, 0)),
      think: msg('assistant', 'hmm', at(9, 1), { content: { content_type: 'thoughts', thoughts: [] } }),
      a1: msg('assistant', 'hi', at(9, 2), { metadata: { model_slug: 'gpt-5-2-thinking' } }),
      u2: { message: { author: { role: 'user' }, create_time: at(11, 0), content: { content_type: 'multimodal_text', parts: [{ content_type: 'image_asset_pointer' }, 'what is this'] } } },
      a2: msg('assistant', 'a cat', at(11, 1), { metadata: { model_slug: 'gpt-5-2-thinking' } }),
    } },
  ]));
  fs.writeFileSync(path.join(dir, 'conversations-001.json'), JSON.stringify([
    { title: 'last year', mapping: { u: msg('user', 'old', new Date(2025, 1, 1).getTime() / 1000) } },
  ]));
  const { chat, agg, seen } = scanGptExport(dir, 2026);
  fs.rmSync(dir, { recursive: true });
  const { conversations, messages, prompts, activeDays, attachments, topModel, longest } = chat;
  assert.deepEqual({ conversations, messages, prompts, activeDays, attachments, topModel, longest: longest.messages },
    { conversations: 1, messages: 4, prompts: 2, activeDays: 1, attachments: 1, topModel: 'GPT-5.2 Thinking', longest: 4 });
  // The same scoring as Claude chats: sessions, entry point and receipts.
  assert.deepEqual([agg.sessions.length, agg.sessions[0].project, agg.entrypoints.chatgpt, agg.please], [1, 'ChatGPT', 2, 1]);
  assert.deepEqual(seen.years, { 2025: 1, 2026: 4 });
});
