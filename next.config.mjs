export default {
  async redirects() {
    return [
      { source: "/", has: [{ type: "cookie", key: "lang", value: "ar" }], destination: "/ar", permanent: false },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
};

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
