"use client";

import { telHref } from "@/lib/analytics";
import { fetcher } from "@/lib/utils";
import { pageUrl } from "@/lib/wordpress";
import { homeSection } from "@/lib/liens";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import useSWR from "swr";

// A link of the WordPress "footer" page (ACF fields), as the REST API returns it.
interface AcfFooterLine {
  text: string;
  link: string;
}

export function SiteFooter() {
  const { data, error } = useSWR(
    pageUrl("footer"),
    fetcher
  );
  if (!data) return null;

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto py-12 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-semibold mb-4 text-white">
              {data?.acf.left.title}
            </h3>
            <p className="mb-4">{data?.acf.left.description}</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-teal-400" />
                {data?.acf.left.phone && (
                  <a
                    href={telHref(data.acf.left.phone)}
                    className="hover:text-teal-400 transition-colors"
                  >
                    {data.acf.left.phone}
                  </a>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-teal-400" />
                {data?.acf.left.email && (
                  <a
                    href={`mailto:${data.acf.left.email}`}
                    className="hover:text-teal-400 transition-colors"
                  >
                    {data.acf.left.email}
                  </a>
                )}
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-teal-400" />
                <span>{data?.acf.left.location}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4 text-white">
              {data?.acf.middle.title}
            </h3>
            <ul className="space-y-2">
              {data?.acf.middle.lines.map((line: AcfFooterLine, index: number) => (
                <li key={index}>
                  {/* Le back-office donne des ancres seules (`#about`) :
                      elles visent l'accueil depuis toute page (#29). */}
                  <Link
                    href={homeSection(line.link)}
                    className="hover:text-teal-400 transition-colors"
                  >
                    {line.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4 text-white">
              {data?.acf.right.title}
            </h3>
            <ul className="space-y-2">
              {data?.acf.right.lines.map((line: AcfFooterLine, index: number) => (
                <li key={index}>
                  {/* Le back-office donne des ancres seules (`#about`) :
                      elles visent l'accueil depuis toute page (#29). */}
                  <Link
                    href={homeSection(line.link)}
                    className="hover:text-teal-400 transition-colors"
                  >
                    {line.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p className="flex items-center justify-center gap-1">
            © {new Date().getFullYear()} - Design et développement par
            <Link
              href="https://dastech.fr"
              target="_blank"
              className="hover:text-teal-400 transition-colors font-bold underline"
            >
              Dastech
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
