export default function BasisInfo() {
  return (
    <div className="w-full rounded-lg shadow-[0_0px_1.2px_rgb(140,140,140)] py-6 px-4">
      <h2 className="mb-6 ml-2 text-lg text-green-200 opacity-60">
        💡 关于我
      </h2>
      <ul className="flex flex-col gap-5 pl-6 text-sm list-disc">
        <li>
          👋 你可以叫我 <span className="font-bold">梁小波</span> 或{" "}
          <span className="font-bold">Xiaobo</span>
        </li>

        <li>
          🌎 现居：{" "}
          <a
            className="font-bold"
            href="https://en.wikipedia.org/wiki/Kunming"
            target="_blank"
          >
            中国 · 昆明
          </a>
        </li>

        <li>
          📱 电话：{" "}
          <a className="font-bold" href="tel:17843124527">
            17843124527
          </a>
        </li>

        <li>
          📧 邮箱：{" "}
          <a className="font-bold" href="mailto:17843124527@163.com">
            17843124527@163.com
          </a>
        </li>

        <li>
          📧 邮箱：{" "}
          <a className="font-bold" href="mailto:liangxiaobo677@gmail.com">
            liangxiaobo677@gmail.com
          </a>
        </li>
      </ul>
    </div>
  );
}
