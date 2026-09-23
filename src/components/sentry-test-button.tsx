import * as Sentry from '@sentry/react';

export function ErrorButton() {
  return (
    <button
      onClick={() => {
        // Send a log before throwing the error
        Sentry.logger.info('User triggered test error', {
          action: 'test_error_button_click',
        });
        // Send a test metric before throwing the error
        Sentry.metrics.count('test_counter', 1);
        throw new Error('This is your first error!');
      }}
      className="text-xs text-red-500/50 hover:text-red-500 transition-colors ml-4"
    >
      Break the world
    </button>
  );
}
