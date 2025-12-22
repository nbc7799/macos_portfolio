import dayjs from "dayjs";

import { navIcons, navLinks } from "#constants";

export default function Navbar() {
  return (
    <nav>
      <div>
        <img src="/images/logo.svg" alt="logo" />
        <p className="font-bold">준규의 포트폴리오</p>
        <ul>
          {navLinks.map(({ id, name, link }) => (
            <li key={id}>
              <a href={link}>{name}</a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <ul>
          {navIcons.map(({ id, img }) => {
            <li key={id}>
              <img src={img} className="icon-hover" alt={`icon-${id}`} />
            </li>;
          })}
        </ul>

        <time datetime="">{dayjs().format("ddd MMM D h:mm A")}</time>
      </div>
    </nav>
  );
}
