"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Status = "confirmed" | "pending";
type Person = "星岩" | "大强";
type Platform = "抖音" | "小红书";
type Task = { id: number; day: number; person: Person; time: string; title: string; status: Status };
type CopyItem = { id: number; platform: Platform; title: string; content: string; tags: string; createdAt: string };

const days = [
  { weekday: "周一", date: "8.10" }, { weekday: "周二", date: "8.11" },
  { weekday: "周三", date: "8.12" }, { weekday: "周四", date: "8.13" },
  { weekday: "周五", date: "8.14" }, { weekday: "周六", date: "8.15" },
];

const seedTasks: Task[] = [
  { id: 1, day: 0, person: "星岩", time: "16:00", title: "猪猪 · 小念得志", status: "confirmed" },
  { id: 2, day: 0, person: "大强", time: "16:00", title: "丁丁 · 郑婷婷", status: "confirmed" },
  { id: 3, day: 1, person: "大强", time: "20:00", title: "小羊 · 辛诗婷", status: "pending" },
  { id: 4, day: 2, person: "星岩", time: "20:00", title: "之之 · 张馨之", status: "confirmed" },
  { id: 5, day: 3, person: "大强", time: "16:00", title: "咩咩 · 杨蔓梓", status: "confirmed" },
];

const seedCopies: CopyItem[] = [
  { id: 101, platform: "抖音", title: "拍摄花絮｜三秒抓住注意力", content: "镜头一开，今天的快乐就有了。原来一条自然松弛的视频，背后藏着这么多小默契。", tags: "#拍摄花絮 #日常记录", createdAt: "今天 10:24" },
  { id: 102, platform: "小红书", title: "新手也能拍出氛围感的 3 个技巧", content: "不需要复杂设备，从光线、构图到动作设计，把这三个细节做好，普通场景也能有故事感。", tags: "#拍摄技巧 #氛围感 #视频创作", createdAt: "昨天 18:40" },
];

export function Scheduler() {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [copies, setCopies] = useState<CopyItem[]>(seedCopies);
  const [platform, setPlatform] = useState<Platform>("抖音");
  const [taskModal, setTaskModal] = useState<{ open: boolean; day: number; person: Person }>({ open: false, day: 0, person: "星岩" });
  const [copyModal, setCopyModal] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("shooting-schedule-tasks");
      const savedCopies = localStorage.getItem("shooting-copy-library");
      if (savedTasks) setTasks(JSON.parse(savedTasks));
      if (savedCopies) setCopies(JSON.parse(savedCopies));
    } catch { /* 使用示例数据 */ }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredCopies = useMemo(() => copies.filter(item => item.platform === platform), [copies, platform]);
  const saveTasks = (next: Task[]) => { setTasks(next); localStorage.setItem("shooting-schedule-tasks", JSON.stringify(next)); };
  const saveCopies = (next: CopyItem[]) => { setCopies(next); localStorage.setItem("shooting-copy-library", JSON.stringify(next)); };

  const cycleStatus = (id: number) => {
    saveTasks(tasks.map(task => task.id === id ? { ...task, status: task.status === "confirmed" ? "pending" : "confirmed" } : task));
    setToast("拍摄状态已更新");
  };

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    saveTasks([...tasks, { id: Date.now(), day: Number(data.get("day")), person: data.get("person") as Person, time: String(data.get("time")), title: String(data.get("title")), status: data.get("status") as Status }]);
    setTaskModal({ ...taskModal, open: false });
    setToast("已加入本周拍摄排期");
  };

  const addCopy = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selectedPlatform = data.get("platform") as Platform;
    saveCopies([{ id: Date.now(), platform: selectedPlatform, title: String(data.get("title")), content: String(data.get("content")), tags: String(data.get("tags")), createdAt: "刚刚" }, ...copies]);
    setPlatform(selectedPlatform);
    setCopyModal(false);
    setToast("文案已收进灵感库");
  };

  const copyText = async (item: CopyItem) => {
    await navigator.clipboard.writeText(`${item.title}\n\n${item.content}\n\n${item.tags}`);
    setToast("文案已复制");
  };

  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="topbar">
          <div className="brand"><span className="brand-dot" />搞点视频拍拍</div>
          <div className="top-note"><span className="live-dot" /> 本周工作台</div>
        </header>

        <div className="split-home">
          <section className="schedule-pane">
            <div className="pane-heading">
              <div><p className="eyebrow">SCHEDULE · 8.10—8.15</p><h1>拍摄排期</h1><p className="subtitle">本周共 {tasks.length} 场 · {tasks.filter(t => t.status === "confirmed").length} 场已确认</p></div>
              <button className="primary-btn" onClick={() => setTaskModal({ open: true, day: 0, person: "星岩" })}>＋ 新增拍摄</button>
            </div>

            <div className="schedule-tip"><span>● 已确认</span><span>● 待确认</span><em>点击任务可切换状态</em></div>
            <div className="schedule compact-schedule">
              <div className="schedule-head"><div>日期</div><div>星岩</div><div>大强</div></div>
              {days.map((day, dayIndex) => (
                <div className={`day-row ${dayIndex === 0 ? "is-today" : ""}`} key={day.weekday}>
                  <div className="day-label"><b>{day.weekday}</b><span>{day.date}</span>{dayIndex === 0 && <i>今天</i>}</div>
                  {(["星岩", "大强"] as const).map(person => {
                    const list = tasks.filter(task => task.day === dayIndex && task.person === person);
                    return <div className="person-cell" data-person={person} key={person}>
                      {list.length ? list.map(task => <button type="button" className={`task-card ${task.status}`} onClick={() => cycleStatus(task.id)} key={task.id}>
                        <span className="task-time">{task.time}</span><strong>{task.title}</strong><small>{task.status === "confirmed" ? "已确认" : "待确认"}</small>
                      </button>) : <button className="empty-cell" onClick={() => setTaskModal({ open: true, day: dayIndex, person })}>＋</button>}
                    </div>;
                  })}
                </div>
              ))}
            </div>
            <p className="footnote">具体拍摄时间以视频群内最终通告为准 · 改期请至少提前两天协调</p>
          </section>

          <section className="copy-pane">
            <div className="pane-heading copy-heading">
              <div><p className="eyebrow">COPY LIBRARY</p><h2>文案采集</h2><p className="subtitle">随手存下好点子，需要时直接拿来用。</p></div>
              <button className="outline-btn" onClick={() => setCopyModal(true)}>＋ 收集文案</button>
            </div>

            <div className="platform-tabs" role="tablist" aria-label="文案平台">
              {(["抖音", "小红书"] as const).map(item => <button key={item} className={platform === item ? "active" : ""} onClick={() => setPlatform(item)}><span className={`platform-icon ${item === "抖音" ? "douyin" : "redbook"}`}>{item === "抖音" ? "抖" : "红"}</span>{item}<b>{copies.filter(copy => copy.platform === item).length}</b></button>)}
            </div>

            <div className="copy-list">
              {filteredCopies.length ? filteredCopies.map(item => <article className="copy-card" key={item.id}>
                <div className="copy-card-top"><span className="copy-platform">{item.platform}</span><span>{item.createdAt}</span></div>
                <h3>{item.title}</h3><p>{item.content}</p><div className="copy-tags">{item.tags}</div>
                <div className="copy-actions"><button onClick={() => copyText(item)}>复制全文</button><button aria-label="删除文案" onClick={() => { saveCopies(copies.filter(copy => copy.id !== item.id)); setToast("文案已删除"); }}>删除</button></div>
              </article>) : <div className="copy-empty"><span>＋</span><h3>还没有{platform}文案</h3><p>把刷到的好句子和自己的灵感收进来。</p><button onClick={() => setCopyModal(true)}>收集第一条</button></div>}
            </div>
          </section>
        </div>
      </section>

      {taskModal.open && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setTaskModal({ ...taskModal, open: false })}><form className="modal" onSubmit={addTask}>
        <div className="modal-title"><div><p className="eyebrow">NEW SHOOT</p><h2>新增拍摄安排</h2></div><button type="button" className="close" onClick={() => setTaskModal({ ...taskModal, open: false })}>×</button></div>
        <div className="form-grid"><div className="field full"><label>主播 · 内容 / 嘉宾</label><input name="title" placeholder="例如：小羊 · 新品口播" required autoFocus /></div><div className="field"><label>拍摄日期</label><select name="day" defaultValue={taskModal.day}>{days.map((d, i) => <option value={i} key={d.weekday}>{d.weekday} · {d.date}</option>)}</select></div><div className="field"><label>拍摄时间</label><input name="time" type="time" defaultValue="16:00" required /></div><div className="field"><label>摄影师</label><select name="person" defaultValue={taskModal.person}><option>星岩</option><option>大强</option></select></div><div className="field"><label>状态</label><select name="status" defaultValue="pending"><option value="pending">待确认</option><option value="confirmed">已确认</option></select></div></div>
        <div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setTaskModal({ ...taskModal, open: false })}>取消</button><button className="primary-btn">加入排期</button></div>
      </form></div>}

      {copyModal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setCopyModal(false)}><form className="modal copy-modal" onSubmit={addCopy}>
        <div className="modal-title"><div><p className="eyebrow">NEW COPY</p><h2>收集一条文案</h2></div><button type="button" className="close" onClick={() => setCopyModal(false)}>×</button></div>
        <div className="form-grid"><div className="field"><label>发布平台</label><select name="platform" defaultValue={platform}><option>抖音</option><option>小红书</option></select></div><div className="field"><label>标题</label><input name="title" placeholder="给灵感起个名字" required /></div><div className="field full"><label>文案正文</label><textarea name="content" rows={6} placeholder="粘贴或写下文案内容……" required /></div><div className="field full"><label>话题标签</label><input name="tags" placeholder="#拍摄日常 #视频创作" /></div></div>
        <div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setCopyModal(false)}>取消</button><button className="primary-btn">保存文案</button></div>
      </form></div>}

      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
