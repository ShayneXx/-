"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Status = "confirmed" | "pending";
type Task = { id: number; day: number; person: "星岩" | "大强"; time: string; title: string; status: Status };

const days = [
  { weekday: "周一", date: "8月10日" },
  { weekday: "周二", date: "8月11日" },
  { weekday: "周三", date: "8月12日" },
  { weekday: "周四", date: "8月13日" },
  { weekday: "周五", date: "8月14日" },
  { weekday: "周六", date: "8月15日" },
];

const seedTasks: Task[] = [
  { id: 1, day: 0, person: "星岩", time: "16:00", title: "猪猪 · 小念得志", status: "confirmed" },
  { id: 2, day: 0, person: "大强", time: "16:00", title: "丁丁 · 郑婷婷", status: "confirmed" },
  { id: 3, day: 1, person: "大强", time: "20:00", title: "小羊 · 辛诗婷", status: "pending" },
  { id: 4, day: 2, person: "星岩", time: "20:00", title: "之之 · 张馨之", status: "confirmed" },
  { id: 5, day: 3, person: "大强", time: "16:00", title: "咩咩 · 杨蔓梓", status: "confirmed" },
];

const rules = [
  "所有主播片子无特殊情况，出片时间不超过 3 天。",
  "通告至少提前 3 天发布；与主播聊妥后，拍摄内容可稍作延迟。",
  "每周最后一个工作日清理本周片子，最晚周六全部发出。",
  "主播有固定可拍日期或时段时，请运营提前备注。",
  "主播失联超过约定时间半小时，取消当周拍摄；特殊情况除外。",
  "调整时间请至少提前两天说明，由编导提前协调。",
];

export function Scheduler() {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [filter, setFilter] = useState<"全部" | "星岩" | "大强">("全部");
  const [modal, setModal] = useState<{ open: boolean; day: number; person: "星岩" | "大强" }>({ open: false, day: 0, person: "星岩" });
  const [toast, setToast] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("shooting-schedule-tasks");
    if (saved) {
      try { setTasks(JSON.parse(saved)); } catch { /* keep defaults */ }
    }
  }, []);

  useEffect(() => {
    if (toast) { const timer = setTimeout(() => setToast(""), 1800); return () => clearTimeout(timer); }
  }, [toast]);

  const visibleTasks = useMemo(() => filter === "全部" ? tasks : tasks.filter((task) => task.person === filter), [filter, tasks]);
  const save = (next: Task[]) => { setTasks(next); localStorage.setItem("shooting-schedule-tasks", JSON.stringify(next)); };
  const openModal = (day = 0, person: "星岩" | "大强" = "星岩") => setModal({ open: true, day, person });

  const cycleStatus = (id: number) => {
    save(tasks.map((task) => task.id === id ? { ...task, status: task.status === "confirmed" ? "pending" : "confirmed" } : task));
    setToast("任务状态已更新");
  };

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Task = {
      id: Date.now(),
      day: Number(data.get("day")),
      person: data.get("person") as Task["person"],
      time: String(data.get("time")),
      title: String(data.get("title")),
      status: data.get("status") as Status,
    };
    save([...tasks, next]);
    setModal({ ...modal, open: false });
    setToast("拍摄任务已加入本周排期");
  };

  return (
    <main className="app-shell">
      <section className="workspace">
        <header className="topbar">
          <div className="brand"><span className="brand-mark">影</span><span>影程</span></div>
          <div className="top-actions">
            <button className="ghost-btn" onClick={() => { save(seedTasks); setToast("已恢复示例排期"); }}>重置本周</button>
            <button className="primary-btn" onClick={() => openModal()}>＋ 新增拍摄</button>
          </div>
        </header>

        <div className="page">
          <div className="hero">
            <div>
              <div className="eyebrow">Shooting schedule</div>
              <h1>本周拍摄计划</h1>
              <p className="subtitle">2026年8月10日 — 8月15日 · 所有时间以视频群最终通告为准</p>
            </div>
            <div className="week-nav" aria-label="周切换">
              <button className="icon-btn" aria-label="上一周" onClick={() => setToast("已是示例中的第一周")}>‹</button>
              <button className="icon-btn today-btn" onClick={() => setToast("已回到本周")}>回到本周</button>
              <button className="icon-btn" aria-label="下一周" onClick={() => setToast("下一周暂无安排")}>›</button>
            </div>
          </div>

          <div className="stats">
            <div className="stat"><div className="stat-label">本周拍摄</div><div className="stat-value">{tasks.length}<span className="stat-note">场</span></div></div>
            <div className="stat"><div className="stat-label">已确认</div><div className="stat-value">{tasks.filter(t => t.status === "confirmed").length}<span className="stat-note">场</span></div></div>
            <div className="stat"><div className="stat-label">待确认</div><div className="stat-value">{tasks.filter(t => t.status === "pending").length}<span className="stat-note">场</span></div></div>
          </div>

          <div className="toolbar">
            <div className="filters" role="tablist" aria-label="摄影师筛选">
              {(["全部", "星岩", "大强"] as const).map((name) => <button key={name} className={`filter ${filter === name ? "active" : ""}`} onClick={() => setFilter(name)}>{name}</button>)}
            </div>
            <div className="legend"><span className="confirmed">已确认</span><span className="pending">待确认</span></div>
          </div>

          <div className="content-grid">
            <section className="schedule" aria-label="本周拍摄日程">
              <div className="schedule-head">
                <div>日期</div>
                <div className="person-head"><span className="avatar">岩</span>星岩</div>
                <div className="person-head"><span className="avatar">强</span>大强</div>
              </div>
              {days.map((day, dayIndex) => (
                <div className={`day-row ${dayIndex === 0 ? "is-today" : ""}`} key={day.weekday}>
                  <div className="day-label"><div className="weekday">{day.weekday}{dayIndex === 0 && <span className="today-tag">今天</span>}</div><div className="date">{day.date}</div></div>
                  {(["星岩", "大强"] as const).map((person) => {
                    const list = visibleTasks.filter((task) => task.day === dayIndex && task.person === person);
                    return <div className="person-cell" data-person={person.slice(-1)} key={person}>
                      {list.length ? list.map((task) => <button type="button" className={`task-card ${task.status}`} key={task.id} onClick={() => cycleStatus(task.id)} title="点击切换确认状态">
                        <div className="task-time">{task.time}</div><div className="task-name">{task.title}</div><div className="task-meta">{task.status === "confirmed" ? "已确认 · 点击更改" : "待确认 · 点击更改"}</div>
                      </button>) : <button className="empty-cell" onClick={() => openModal(dayIndex, person)}>＋ 添加安排</button>}
                    </div>;
                  })}
                </div>
              ))}
            </section>

            <aside className="side-panel">
              <div className="side-title"><h2>拍摄须知</h2><span className="rule-count">{rules.length} 条规则</span></div>
              <div className="rules">{rules.map((rule, index) => <div className="rule" key={rule}><span className="rule-num">{String(index + 1).padStart(2, "0")}</span><p>{rule}</p></div>)}</div>
              <div className="notice">时间为预估安排，具体拍摄时间请以视频群内最终通告为准。</div>
            </aside>
          </div>
        </div>
      </section>

      {modal.open && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal({ ...modal, open: false })}>
        <form className="modal" onSubmit={addTask}>
          <div className="modal-title"><h2>新增拍摄安排</h2><button type="button" className="close" aria-label="关闭" onClick={() => setModal({ ...modal, open: false })}>×</button></div>
          <div className="form-grid">
            <div className="field full"><label htmlFor="title">主播 · 内容 / 嘉宾</label><input id="title" name="title" placeholder="例如：小羊 · 新品口播" required autoFocus /></div>
            <div className="field"><label htmlFor="day">拍摄日期</label><select id="day" name="day" defaultValue={modal.day}>{days.map((d, i) => <option value={i} key={d.weekday}>{d.weekday} · {d.date}</option>)}</select></div>
            <div className="field"><label htmlFor="time">拍摄时间</label><input id="time" name="time" type="time" defaultValue="16:00" required /></div>
            <div className="field"><label htmlFor="person">摄影师</label><select id="person" name="person" defaultValue={modal.person}><option>星岩</option><option>大强</option></select></div>
            <div className="field"><label htmlFor="status">当前状态</label><select id="status" name="status" defaultValue="pending"><option value="pending">待确认</option><option value="confirmed">已确认</option></select></div>
          </div>
          <div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setModal({ ...modal, open: false })}>取消</button><button className="primary-btn" type="submit">加入排期</button></div>
        </form>
      </div>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
