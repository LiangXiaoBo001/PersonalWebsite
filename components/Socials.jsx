import { Github, Linkedin, Mail } from "lucide-react";
import SocialMediaLink from "./SocialMediaLink";

function Socials() {
  return (
    <div className="flex gap-6 ">
      <span
        className="flex items-center justify-center w-8 h-8 p-[5px] opacity-30 cursor-not-allowed"
        title="暂未开放"
        aria-disabled="true"
      >
        <Linkedin />
      </span>
      <SocialMediaLink link="https://github.com/LiangXiaoBo001/PersonalWebsite">
        <Github />
      </SocialMediaLink>
      <span
        className="flex items-center justify-center w-8 h-8 p-[5px] opacity-30 cursor-not-allowed"
        title="暂未开放"
        aria-disabled="true"
      >
        <Mail />
      </span>
    </div>
  );
}

export default Socials;
