export const site = {
  domain: "reiqbit.my.id",
  url: "https://www.reiqbit.my.id/",
  title: "reiqbit.my.id | somewhere between blocks and dreams.",
  description:
    "The personal corner of reiqbit. Web3, giveaways, account history, music, and everything in between.",
  name: "reiqbit",
  handle: "@reiqbit",
  tagline: "somewhere between blocks and dreams.",
  links: {
    x: "https://x.com/reiqbit",
    telegram: "https://t.me/akunwnii",
  },
  themeColor: "#A4B0A0",
} as const;

export const navItems = [
  { label: "About", href: "#about", index: "01" },
  { label: "Identity Records", href: "#records", index: "02" },
  { label: "Account History", href: "#suspicious", index: "03" },
  { label: "Device Proofs", href: "#proofs", index: "04" },
  { label: "Contact", href: "#contact", index: "05" },
] as const;

export const aboutFacts = [
  { label: "Alias", value: "reiqbit" },
  { label: "Main account", value: "@reiqbit" },
  { label: "Field of study", value: "English Literature" },
  { label: "Interests", value: "Web3, giveaways, music, anime, and digital culture" },
  { label: "Everyday setup", value: "Smartphone and laptop" },
] as const;
