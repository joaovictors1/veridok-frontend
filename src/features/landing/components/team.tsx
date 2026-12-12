"use client";

import { ChevronDown, ExternalLink } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PRACTICE_AREAS, TEAM, type TeamMember } from "../content";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./team.module.css";
import { SectionMark } from "./section-mark";

const AREA_TITLE = Object.fromEntries(PRACTICE_AREAS.map((a) => [a.key, a.title]));

/** Who signs the reports: photo, registration, a short bio and the CV behind a disclosure. */
export function Team() {
  return (
    <section id="equipe" className={`${styles.section} ${shared.section}`} aria-labelledby="team-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <div>
            <SectionMark n={4}>Equipe</SectionMark>
            <RevealLines id="team-title" className={`${shared.title} ${styles.title}`}>
              Quem assina os laudos.
            </RevealLines>
          </div>
          <Reveal as="p" index={2} className={styles.intro}>
            Conheça a formação e a trajetória de cada profissional responsável. Todo laudo leva o nome e o registro de
            quem examinou.
          </Reveal>
        </header>

        <ul className={styles.grid}>
          {TEAM.map((member, i) => (
            <Reveal as="li" key={`${member.role}-${i}`} index={i % 3}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function MemberCard({ member }: { member: TeamMember }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = member.photo && !photoFailed;
  return (
    <article className={`${styles.card} ${member.draft ? styles.draft : ""}`}>
      <div className={styles.photo}>
        {showPhoto ? (
          <Image
            src={member.photo!}
            alt={`Foto de ${member.name}`}
            fill
            sizes="(min-width: 62rem) 30vw, (min-width: 40rem) 45vw, 90vw"
            className={styles.img}
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">
            {member.draft ? "Foto" : initials(member.name)}
          </span>
        )}
        {member.draft && <span className={styles.badge}>Perfil em preparação</span>}
      </div>

      <div className={styles.body}>
        <ul className={styles.areas} aria-label="Áreas de atuação">
          {member.areas.map((a) => (
            <li key={a}>{AREA_TITLE[a]}</li>
          ))}
        </ul>
        <h3 className={styles.name}>{member.name}</h3>
        <p className={styles.role}>
          {member.role}
          {member.registration && <span className={styles.reg}> · {member.registration}</span>}
        </p>
        <p className={styles.bio}>{member.bio}</p>

        <details className={styles.cv}>
          <summary>
            Ver currículo <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <ul>
            {member.cv.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {member.cvLink && (
            <a href={member.cvLink} target="_blank" rel="noopener noreferrer" className={styles.cvLink}>
              Currículo completo <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </details>
      </div>
    </article>
  );
}
