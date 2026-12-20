import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

/**
 * EN: Root application configuration with HttpClient enabled for API calls.
 * RU: Корневая конфигурация приложения с включённым HttpClient для запросов к API.
 */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],
};
