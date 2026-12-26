export default {
  async redirects() {
    return [
      { source: "/", has: [{ type: "cookie", key: "lang", value: "ar" }], destination: "/ar", permanent: false },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
};
