import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    turbopack: {
        rules: {
            '*.svg': {
                loaders: [{
                    loader: '@svgr/webpack',
                    options: {
                      svgProps: { className: 'group overflow-visible' },
                      typescript: true,
                      svgoConfig: {
                          plugins: [
                            {
                              name: 'prefixIds',
                              params: {
                                prefixIds: false,
                                prefixClassNames: false,
                              },
                            },
                          ],
                      },
                    }
                }],
                as: '*.js'
            }
        }
    },
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'gearstore.site',
          pathname: '**'
        },
        {
          protocol: "http",
          hostname: "localhost",
          pathname: '**'
        }
      ]
    }
};

export default nextConfig;
