self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!api|_next\\/static|_next\\/image|favicon.ico|.*\\..*).*))(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/account(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/account"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/auth(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/auth/:path*"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/wg(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/wg"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/wg(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/wg/:path*"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/calendar(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/calendar/:path*"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/upload(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/upload/:path*"
  },
  {
    "regexp": "^\\/app-demo(?:\\/(_next\\/data\\/[^/]{1,}))?\\/api\\/cron(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/api/cron/:path*"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()