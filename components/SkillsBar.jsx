import DockerIcon from "@/public/icons/DockerIcon";
import JavaIcon from "@/public/icons/JavaIcon";
import MySQLIcon from "@/public/icons/MySQLIcon";
import NextIcon from "@/public/icons/NextIcon";
import PythonIcon from "@/public/icons/PythonIcon";
import RabbitMQIcon from "@/public/icons/RabbitMQIcon";
import ReactIcon from "@/public/icons/ReactIcon";
import RedisIcon from "@/public/icons/RedisIcon";
import ShadcnIcon from "@/public/icons/ShadcnIcon";
import SpringBootIcon from "@/public/icons/SpringBootIcon";
import SpringIcon from "@/public/icons/SpringIcon";
import TailwindIcon from "@/public/icons/TailwindIcon";
import TypeScriptIcon from "@/public/icons/TypeScriptIcon";
import VueIcon from "@/public/icons/VueIcon";

const ROW1 = [
  { Icon: JavaIcon, name: "Java" },
  { Icon: PythonIcon, name: "Python" },
  { Icon: SpringBootIcon, name: "Spring Boot" },
  { Icon: MySQLIcon, name: "MySQL" },
  { Icon: RabbitMQIcon, name: "RabbitMQ" },
  { Icon: RedisIcon, name: "Redis" },
  { Icon: SpringIcon, name: "Spring Cloud" },
  { Icon: DockerIcon, name: "Docker" },
];

const ROW2 = [
  { Icon: TypeScriptIcon, name: "TypeScript" },
  { Icon: VueIcon, name: "Vue" },
  { Icon: ReactIcon, name: "React" },
  { Icon: NextIcon, name: "Next.js" },
  { Icon: TailwindIcon, name: "Tailwind CSS" },
  { Icon: ShadcnIcon, name: "shadcn/ui" },
];

function SkillItem({ Icon, name }) {
  return (
    <span className="relative group flex items-center">
      <Icon className="skillsIcon" />
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-zinc-800 px-2 py-1 text-xs text-zinc-100 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
        {name}
      </span>
    </span>
  );
}

export default function SkillsBar() {
  return (
    <div className="flex flex-col w-full gap-6 px-6 py-4 shadow-[0_0px_1.2px_rgb(140,140,140)] rounded-lg ">
      <h2 className="text-lg">
        ⚙️ <span className="text-green-200 opacity-60">技术栈</span>
      </h2>
      <div className="flex flex-col items-center justify-center gap-5">
        <div className="flex justify-between w-full">
          {ROW1.map(({ Icon, name }) => (
            <SkillItem key={name} Icon={Icon} name={name} />
          ))}
        </div>
        <div className="flex justify-between w-full">
          {ROW2.map(({ Icon, name }) => (
            <SkillItem key={name} Icon={Icon} name={name} />
          ))}
          <span className="skillsIcon" aria-hidden="true" />
          <span className="skillsIcon" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
