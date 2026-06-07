import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { definePreset, palette } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { DialogService } from 'primeng/dynamicdialog';
import { routes } from './app.routes';
import { accessTokenInitilizer } from './shared/initilizers/access-token.initilizer';
import { cacheInterceptor } from './shared/interceptors/cache.interceptor';
import { jwtInterceptor } from './shared/interceptors/jwt.interceptor';
import { DOCS_APIS_SERVICE_URL_TOKEN } from './shared/tokens/docs-apis-service-url.token';
import { USERS_APIS_SERVICE_URL_TOKEN } from './shared/tokens/users-apis-service-url.token';
import { USERS_FRONTEND_SERVICE_URL_TOKEN } from './shared/tokens/users-frontend-service-url.token';

const MyPreset = definePreset(Aura, {
  semantic: {
    primary: palette('{blue}'),
    colorScheme: {
      light: {
        surface: palette('{yellow}'),
        primary: { color: '{primary.900}' },
        content: { color: '{zinc.800}', borderColor: '{surface.500}' },
        text: {
          muted: { color: '{zinc.300}' },
        },
        formField: {
          placeholderColor: '{zinc.400}',
          borderRadius: 'var(--radius-3xl)',
        },
      },
    },
  },
  components: {
    paginator: {
      colorScheme: {
        light: {
          root: {
            background: 'transparent',
          },
        },
      },
    },
    button: {
      colorScheme: {
        light: {
          root: {
            secondary: {
              borderColor: '{surface.400}',
              hoverBorderColor: '{surface.400}',
              color: '{primary.900}',
              background: '{zinc.100}',
              hoverBackground: '{zinc.50}',
              hoverColor: '{primary.900}',
            },
          },
          outlined: {
            secondary: {
              borderColor: '{surface.400}',
              color: '{primary.900}',
              hoverBackground: '{surface.400}',
            },
          },
        },
      },
    },
    inputtext: {
      colorScheme: {
        light: {
          root: {
            focusRing: {
              width: '2px',
              style: 'solid',
              color: '{primary.200}',
              offset: '1px',
            },
          },
        },
      },
    },
    card: {
      root: {
        borderRadius: 'var(--radius-3xl)',
      },
    },
    dialog: {
      colorScheme: {
        light: {
          root: { color: '{zinc.800}' },
        },
      },
      root: {
        borderRadius: 'var(--radius-2xl)',
      },
      content: {
        padding: '0',
      },
    },
    tooltip: {
      colorScheme: {
        light: {
          root: {
            background: '{primary.900}',
            color: '{surface.100}',
          },
        },
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    providePrimeNG({
      ripple: true,
      theme: {
        preset: MyPreset,
        options: {
          darkModeSelector: false,
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng',
          },
        },
      },
    }),
    provideHttpClient(withInterceptors([jwtInterceptor, cacheInterceptor])),
    accessTokenInitilizer,
    MessageService,
    ConfirmationService,
    DialogService,
    {
      provide: USERS_APIS_SERVICE_URL_TOKEN,
      useValue: 'http://172.25.3.20/wpu-users/apis',
      // useValue: 'http://localhost:3001/wpu-users/apis',
    },
    {
      provide: USERS_FRONTEND_SERVICE_URL_TOKEN,
      useValue: 'http://172.25.3.20/wpu-users',
      // useValue: 'http://localhost:4201/wpu-users',
    },
    {
      provide: DOCS_APIS_SERVICE_URL_TOKEN,
      useValue: 'http://172.25.3.20/wpu-docs/apis',
      // useValue: 'http://localhost:3000/wpu-docs/apis',
    },
  ],
};
