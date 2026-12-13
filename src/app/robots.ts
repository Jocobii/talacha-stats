import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/shared/i18n/seo";

const siteUrl = getSiteUrl();

// `/player/` y `/ranking` se bloquean temporalmente para bajar el egress de la DB.
const PRIVATE_AND_COSTLY_PATHS = [
	"/admin/",
	"/api/",
	"/login",
	"/player/",
	"/en/player/",
	"/ranking",
	"/en/ranking",
];

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				// Crawlers de redes sociales — necesitan acceso para generar previews
				userAgent: [
					"facebookexternalhit",
					"Twitterbot",
					"WhatsApp",
					"LinkedInBot",
					"TelegramBot",
					"Slackbot",
				],
				allow: "/",
			},
			{
				// Bots de SEO estándar
				userAgent: ["Googlebot", "Bingbot", "DuckDuckBot"],
				allow: "/",
				disallow: PRIVATE_AND_COSTLY_PATHS,
			},
			{
				// Resto — permitir páginas públicas
				userAgent: "*",
				allow: "/",
				disallow: PRIVATE_AND_COSTLY_PATHS,
			},
		],
		sitemap: `${siteUrl}/sitemap.xml`,
	};
}
