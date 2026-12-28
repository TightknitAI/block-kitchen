import { fireEvent, render, screen } from '@testing-library/react';
import { validateBlockKit } from '@tightknitai/slack-block-kit-validator';
import type { InputBlock, StaticSelect } from 'slack-web-api-client';
import { describe, expect, it, vi } from 'vitest';
import { BlockEditor } from '../src/components/editors/block-editor';
import { toSlackBlocks } from '../src/lib/to-slack-blocks';

const selectBlock = (fields: Partial<StaticSelect> = {}): InputBlock => ({
  type: 'input',
  label: { type: 'plain_text', text: 'Team' },
  element: {
    type: 'static_select',
    action_id: 'team',
    options: [{ text: { type: 'plain_text', text: 'Sales' }, value: 'sales' }],
    ...fields
  }
});

function mount(fields?: Partial<StaticSelect>) {
  const onChange = vi.fn();
  render(<BlockEditor block={selectBlock(fields)} onChange={onChange} />);
  return { onChange, checkbox: screen.getByLabelText('Show a search box') as HTMLInputElement };
}

describe('StaticSelectEditor search box', () => {
  it('is off when the field is missing, and turning it on makes a block Slack accepts', () => {
    const { onChange, checkbox } = mount();
    expect(checkbox.checked).toBe(false);
    fireEvent.click(checkbox);
    const next = onChange.mock.calls[0]?.[0];
    expect(next).toEqual(selectBlock({ show_search_input: true }));
    const sent = toSlackBlocks([next]);
    expect(sent).toMatchObject([{ element: { show_search_input: true } }]);
    expect(validateBlockKit(sent).valid).toBe(true);
  });

  it('drops the field when turned off', () => {
    const { onChange, checkbox } = mount({ show_search_input: true });
    expect(checkbox.checked).toBe(true);
    fireEvent.click(checkbox);
    expect(onChange.mock.calls[0]?.[0].element.show_search_input).toBeUndefined();
  });
});
