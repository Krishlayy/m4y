import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { founders } from "@/data/founders";

const cardColors = ["bg-white", "bg-[#FFD700]", "bg-[#D0E5FF]"];

export default function OurTeamPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full">
        <section className="px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20 border-b-4 border-black bg-[#F4F4F5]">
          <div className="max-w-5xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-black text-[#FFD700] font-black text-xs uppercase tracking-widest border-2 border-black mb-5">
              <Terminal className="w-4 h-4 text-[#FF3B00]" />
              OUR TEAM · M4Y ENGINEERING STUDIO
            </span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter mb-4">
              The Builders Behind M4Y.
            </h1>
            <p className="text-lg sm:text-xl font-bold max-w-3xl text-black/80 leading-relaxed">
              We kept <strong>Marketing For You (M4Y)</strong>{" "}
              as our brand name while focusing 100% on technology—engineering custom websites, SaaS &amp; software products, mobile apps, and AI agents with zero outsourcing.
            </p>
          </div>
        </section>

        <section className="px-5 sm:px-8 py-20 bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {founders.map((member, idx) => (
              <div
                key={member.id}
                className={`border-4 border-black p-8 shadow-[8px_8px_0_#000] flex flex-col justify-between ${
                  cardColors[idx % cardColors.length]
                }`}
              >
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative w-18 h-18 rounded-full overflow-hidden border-4 border-black shrink-0 bg-black text-[#FFD700] flex items-center justify-center font-black text-2xl">
                      {member.avatar ? (
                        <Image src={member.avatar} alt={member.name} fill sizes="72px" className="object-cover" />
                      ) : (
                        <span>{member.initials}</span>
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black uppercase">{member.name}</h2>
                      <p className="font-black text-[11px] uppercase tracking-wider bg-black text-white px-2.5 py-1 inline-block mt-1">
                        {member.department}
                      </p>
                    </div>
                  </div>
                  <p className="font-black text-xs uppercase tracking-wider text-black/60 mb-3">
                    {member.role}
                  </p>
                  <p className="font-bold text-sm sm:text-base text-black/85 leading-relaxed mb-6">
                    {member.bio}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-7">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-white text-black border-2 border-black font-black text-xs uppercase"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t-4 border-black/15">
                  {member.socials.linkedin ? (
                    <a
                      href={member.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-black text-sm uppercase hover:text-[#FF3B00]"
                    >
                      LinkedIn <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <span className="font-black text-xs uppercase text-black/60">Engineering</span>
                  )}
                  <Link href="/book-call" className="btn-primary !py-2.5 !px-4 text-xs">
                    Book Call <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
