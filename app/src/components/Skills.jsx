/* Real language and tool logos, in their own colours (devicon, MIT). */
import java from 'devicon/icons/java/java-original.svg'
import python from 'devicon/icons/python/python-original.svg'
import c from 'devicon/icons/c/c-original.svg'
import ts from 'devicon/icons/typescript/typescript-original.svg'
import js from 'devicon/icons/javascript/javascript-original.svg'
import kotlin from 'devicon/icons/kotlin/kotlin-original.svg'
import cpp from 'devicon/icons/cplusplus/cplusplus-original.svg'
import bash from 'devicon/icons/bash/bash-original.svg'
import postgres from 'devicon/icons/postgresql/postgresql-original.svg'
import fastapi from 'devicon/icons/fastapi/fastapi-original.svg'
import node from 'devicon/icons/nodejs/nodejs-original.svg'
import sqlite from 'devicon/icons/sqlite/sqlite-original.svg'
import redis from 'devicon/icons/redis/redis-original.svg'
import mongodb from 'devicon/icons/mongodb/mongodb-original.svg'
import mysql from 'devicon/icons/mysql/mysql-original.svg'
import numpy from 'devicon/icons/numpy/numpy-original.svg'
import pandas from 'devicon/icons/pandas/pandas-original.svg'
import tensorflow from 'devicon/icons/tensorflow/tensorflow-original.svg'
import opencv from 'devicon/icons/opencv/opencv-original.svg'
import react from 'devicon/icons/react/react-original.svg'
import html from 'devicon/icons/html5/html5-original.svg'
import css from 'devicon/icons/css3/css3-original.svg'
import compose from 'devicon/icons/jetpackcompose/jetpackcompose-original.svg'
import pytest from 'devicon/icons/pytest/pytest-original.svg'
import vitest from 'devicon/icons/vitest/vitest-original.svg'
import playwright from 'devicon/icons/playwright/playwright-original.svg'
import linux from 'devicon/icons/linux/linux-original.svg'
import docker from 'devicon/icons/docker/docker-original.svg'
import git from 'devicon/icons/git/git-original.svg'
import gha from 'devicon/icons/githubactions/githubactions-original.svg'
import azure from 'devicon/icons/azure/azure-original.svg'

const SQL = (
  <svg viewBox="0 0 24 24" fill="none" stroke="#1D4E4A" strokeWidth="1.8" strokeLinecap="round"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></svg>
)
const SV = (
  <svg viewBox="0 0 24 24" fill="none" stroke="#1D4E4A" strokeWidth="1.8" strokeLinecap="round"><rect x="6" y="6" width="12" height="12" rx="1.5" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>
)

export const LANGUAGES = [
  ['Java', java], ['Python', python], ['SQL', SQL], ['C', c], ['TypeScript', ts],
  ['JavaScript', js], ['Kotlin', kotlin], ['C++', cpp], ['Bash', bash], ['SystemVerilog', SV],
]

/* Rows keep the profile's wording; known tools get their logo. */
const LOGO = {
  FastAPI: fastapi, 'Node.js': node, PostgreSQL: postgres, SQLite: sqlite, Redis: redis, MongoDB: mongodb,
  MySQL: mysql, NumPy: numpy, Pandas: pandas, 'TensorFlow/Keras': tensorflow, OpenCV: opencv, React: react,
  HTML: html, CSS: css, 'Jetpack Compose': compose, pytest, Vitest: vitest, Playwright: playwright,
  'Linux (LFCS)': linux, Docker: docker, Git: git, 'GitHub Actions': gha, 'Microsoft Azure': azure,
}

function Logo({ src, className }) {
  return typeof src === 'string'
    ? <img src={src} alt="" width="24" height="24" loading="lazy" className={className} />
    : <span className={className}>{src}</span>
}

export function LanguageTiles() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {LANGUAGES.map(([name, src]) => (
        <li key={name}>
          <div data-tilt="14" className="tile flex items-center gap-3 rounded-2xl border border-rule bg-card px-4 py-3.5">
            <Logo src={src} className="tile-logo block h-7 w-7 shrink-0" />
            <span className="font-medium">{name}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function SkillRow({ items }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-graphite">
      {items.split(', ').map((s) => (
        <li key={s} className="inline-flex items-center gap-1.5">
          {LOGO[s] && <img src={LOGO[s]} alt="" width="16" height="16" loading="lazy" className="h-4 w-4" />}
          {s}
        </li>
      ))}
    </ul>
  )
}
