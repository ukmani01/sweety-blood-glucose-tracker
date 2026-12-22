import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReadingForm } from '../components/readings/ReadingForm.jsx';
import { getLocalTodayString } from '../utils/dateUtils.js';

describe('ReadingForm', () => {
  const today = getLocalTodayString();

  it('shows validation error when glucose value is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ReadingForm
        initialValues={{ date: today, timeSlot: 'Morning (Fasting)' }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(await screen.findByText('Please enter a glucose value.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects values below 40 and above 600 mg/dL', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ReadingForm
        initialValues={{ date: today, timeSlot: 'Morning (Fasting)' }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '35');
    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '650');
    await user.click(screen.getByRole('button', { name: /save reading/i }));
    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('disables already occupied slots on the same date', () => {
    render(
      <ReadingForm
        initialValues={{ date: today }}
        existingReadingsForDate={[
          { id: '1', date: today, timeSlot: 'Morning (Fasting)', glucoseValue: 96 },
        ]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const fastingOption = screen.getByRole('option', { name: /morning \(fasting\)/i });
    expect(fastingOption).toBeDisabled();
  });

  it('submits valid reading data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ReadingForm
        initialValues={{ date: today, timeSlot: 'After Lunch' }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/glucose value/i), '128');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      date: today,
      timeSlot: 'After Lunch',
      glucoseValue: 128,
    });
  });

  it('rejects future dates with exact validation message', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, '0')}-${String(tomorrowDate.getDate()).padStart(2, '0')}`;

    render(
      <ReadingForm
        initialValues={{ date: tomorrow, timeSlot: 'Morning (Fasting)' }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/glucose value/i), '110');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(await screen.findByText('Date cannot be in the future.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
