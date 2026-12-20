import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('shows a toast and dismisses it automatically after the duration', () => {
    service.show('success', 'Saved', 3000);

    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0]?.message).toBe('Saved');
    expect(service.toasts()[0]?.tone).toBe('success');

    vi.advanceTimersByTime(2999);
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('supports manual dismissal by id', () => {
    service.show('info', 'First');
    service.show('error', 'Second');

    const firstId = service.toasts()[0]?.id;
    expect(firstId).toBeDefined();
    if (firstId !== undefined) {
      service.dismiss(firstId);
    }

    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0]?.message).toBe('Second');
  });
});
