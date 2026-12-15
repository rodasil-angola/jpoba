// Instala o WooCommerce e configura-o só como catálogo (sem carrinho nem checkout públicos).
import { rest, enviar } from "./wp-api.mjs";
let p = (await rest("wp/v2/plugins?search=woocommerce")).find((x) => x.plugin === "woocommerce/woocommerce");
if (!p) p = await enviar("wp/v2/plugins", { slug: "woocommerce", status: "active" });
else if (p.status !== "active") p = await enviar(`wp/v2/plugins/${p.plugin}`, { status: "active" });
console.log(p.plugin, p.version, p.status);
const set = async (g, id, value) => { try { const r = await enviar(`wc/v3/settings/${g}/${id}`, { value }, "PUT"); console.log(id, "=", r.value); } catch (e) { console.log(id, "ERRO", e.message.slice(0, 160)); } };
await set("general", "woocommerce_default_country", "AO:LUA");
await set("general", "woocommerce_currency", "AOA");
await set("general", "woocommerce_currency_pos", "right_space");
await set("general", "woocommerce_price_thousand_sep", ".");
await set("general", "woocommerce_price_decimal_sep", ",");
await set("general", "woocommerce_price_num_decimals", "0");
await set("products", "woocommerce_enable_reviews", "no");
for (const x of await rest("wp/v2/pages?context=edit&per_page=100&status=any")) console.log(x.id, x.status, x.slug);
