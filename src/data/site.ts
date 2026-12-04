export const site = {
  domain: "reiqbit.info",
  url: "https://reiqbit.info/",
  title: "reiqbit.info | Rei Ayanami",
  description:
    "Somewhere between blocks and dreams. The personal archive of @reiqbit.",
  name: "Rei Ayanami",
  handle: "@reiqbit",
  tagline: "Somewhere between blocks and dreams.",
  location: "Genesis",
  designation: "UNIT-00",
  links: {
    x: "https://x.com/reiqbit",
    telegram: "https://t.me/akunwnii",
  },
  themeColor: "#080D19",
} as const;

export const navItems = [
  { label: "About", href: "#about", index: "01" },
  { label: "Identity Records", href: "#records", index: "02" },
  { label: "Suspicious List", href: "#suspicious", index: "03" },
  { label: "Proof Archive", href: "#proofs", index: "04" },
  { label: "Contact", href: "#contact", index: "05" },
] as const;

export const aboutFacts = [
  { label: "Name", value: "Rei" },
  { label: "Origin", value: "Genesis" },
  { label: "Interests", value: "Web3 & Giveaways" },
  { label: "Equipment", value: "Smartphone / Laptop" },
  { label: "Main account", value: "@reiqbit" },
  { label: "Designation", value: "UNIT-00", note: "fictional branding element" },
] as const;
