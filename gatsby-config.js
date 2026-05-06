module.exports = {
  siteMetadata: {
    title: `Abby's Goods`,
    description: `Home bakery offering fresh sourdough and cookies, made with love.`,
    siteUrl: `https://abbysgoods.com`,
  },
  plugins: [
    {
      resolve: `gatsby-plugin-google-fonts`,
      options: {
        fonts: [
          `Playfair Display\:400,400i,600,700`,
          `Lato\:300,400,400i`,
        ],
        display: 'swap',
      },
    },
  ],
}
