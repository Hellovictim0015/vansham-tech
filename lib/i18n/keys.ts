/** Message keys. The order here is the order of every language array in messages-*.ts. */
export const KEYS = [
  "nav.workspace", "nav.home", "nav.tree", "nav.members", "nav.gallery", "nav.documents",
  "nav.dna", "nav.kul", "nav.admin", "nav.settings", "nav.profile", "nav.logout",
  "auth.headline", "auth.start", "auth.login", "auth.create", "auth.name", "auth.mobile",
  "auth.password", "auth.getotp", "auth.haveacc", "auth.noacc", "auth.register", "auth.language",
  "auth.welcomeback", "auth.verify", "auth.verifybtn", "auth.resend", "auth.choose",
  "auth.newfamily", "auth.joinfamily", "common.back",
  "dash.hello", "dash.welcome", "dash.refcode", "dash.legacy1", "dash.legacy2", "dash.explore",
  "dash.addanc", "dash.memories", "dash.newmemory",
  "tree.chart", "tree.tree", "tree.relations",
  "set.sub", "set.language", "set.languagedesc", "set.tour", "set.tourdesc",
  "tour.skip", "tour.next", "tour.prev", "tour.done", "tour.step",
  "tour.welcome.t", "tour.welcome.x", "tour.hero.x", "tour.tree.x", "tour.members.x",
  "tour.gallery.x", "tour.documents.x", "tour.dna.x", "tour.kul.x", "tour.admin.x",
  "tour.settings.x", "tour.profile.x", "tour.memories.x",
] as const;

export type MsgKey = (typeof KEYS)[number];
