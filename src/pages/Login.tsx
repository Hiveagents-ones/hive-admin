import { useState, useRef, useEffect } from "react";
import { Button, Card, ConfigProvider, Form, Input, message, theme as antTheme } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { login, getAdminMe, changePassword } from "../utils/api";
import { setAuth } from "../store/useAuth";

// ONES logo pixel data (40x20, 居中) — 来源: /Users/prayer/grid/pixel-logo-demo.html
// Logo 内容: 20 cols × 9 rows, 居中于 cols 10-29, rows 5-13
const onesData: number[][] = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,1,1,1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,1,1,1,1,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];

const CELL = 14;
const PADDING = 3;
const DATA_ROWS = onesData.length;
const DATA_COLS = onesData[0].length;

// 预计算视口（与 PixelLogoAnimation.init 逻辑一致）
function computeBounds(data: number[][]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let y = 0; y < data.length; y++)
    for (let x = 0; x < data[y].length; x++)
      if (data[y][x]) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
  return { minX, minY, maxX, maxY };
}

const BOUNDS = computeBounds(onesData);
const VIEW_X = Math.max(0, BOUNDS.minX - PADDING);
const VIEW_Y = Math.max(0, BOUNDS.minY - PADDING);
const VIEW_COLS = BOUNDS.maxX - VIEW_X + PADDING + 1;
const VIEW_ROWS = BOUNDS.maxY - VIEW_Y + PADDING + 1;
const CANVAS_W = VIEW_COLS * CELL;
const CANVAS_H = VIEW_ROWS * CELL;

type Phase = "animating" | "fading" | "done";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<Phase>("animating");
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const oldPasswordRef = useRef("");
  const tokenRef = useRef({ access: "", refresh: "", username: "" });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // PixelLogoAnimation 动画（暗色模式：黑底白像素）
  // 来源: /Users/prayer/grid/pixel-logo-component.js
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    // 分析像素数据
    const allPixels = new Set<string>();
    const pixelsByRow = new Map<number, string[]>();
    const pixelsByCol = new Map<number, string[]>();

    for (let y = 0; y < DATA_ROWS; y++) {
      for (let x = 0; x < DATA_COLS; x++) {
        if (onesData[y][x]) {
          const key = `${x},${y}`;
          allPixels.add(key);
          if (!pixelsByRow.has(y)) pixelsByRow.set(y, []);
          if (!pixelsByCol.has(x)) pixelsByCol.set(x, []);
          pixelsByRow.get(y)!.push(key);
          pixelsByCol.get(x)!.push(key);
        }
      }
    }

    // 最优覆盖算法：选像素最多的 3 行 + 贪心选列覆盖剩余
    const rows = [...pixelsByRow.keys()].sort((a, b) => a - b);
    const cols = [...pixelsByCol.keys()].sort((a, b) => a - b);

    const rowsByCount = [...rows].sort(
      (a, b) => pixelsByRow.get(b)!.length - pixelsByRow.get(a)!.length,
    );
    const mainRows = rowsByCount.slice(0, 3);

    const coveredByRows = new Set<string>();
    for (const row of mainRows)
      for (const key of pixelsByRow.get(row)!) coveredByRows.add(key);

    const uncovered = new Set<string>();
    for (const key of allPixels) if (!coveredByRows.has(key)) uncovered.add(key);

    const neededCols: number[] = [];
    while (uncovered.size > 0) {
      let bestCol = -1, bestCount = 0;
      for (const col of cols) {
        let count = 0;
        for (const key of pixelsByCol.get(col)!) if (uncovered.has(key)) count++;
        if (count > bestCount) { bestCount = count; bestCol = col; }
      }
      if (bestCol === -1) break;
      neededCols.push(bestCol);
      for (const key of pixelsByCol.get(bestCol)!) uncovered.delete(key);
    }

    const optimalRows = mainRows.sort((a, b) => a - b);
    const optimalCols = neededCols.sort((a, b) => a - b);

    // 丝带参数
    const fullWidth = (BOUNDS.maxX + PADDING * 2) * CELL;
    const fullHeight = (BOUNDS.maxY + PADDING * 2) * CELL;
    const RIBBON_SPEED = 10;
    const RIBBON_LENGTH = 300;
    const GRID_FADE_SPEED = 3.5;
    const ROW_DELAY = 0.08;
    const COL_DELAY = 0.05;

    // 状态
    const traces = new Map<string, number>();
    let animPhase = 0; // 0: 网格淡入, 1: 丝带, 2: 网格淡出, 3: 完成
    let gridOpacity = 0;

    // Ribbon class — 来源: pixel-logo-component.js:330
    class Ribbon {
      isH: boolean; pos: number; fromStart: boolean;
      delay: number; speed: number; length: number;
      thickness: number; maxDim: number; head: number; alive: boolean;

      constructor(isH: boolean, pos: number, fromStart: boolean, delay: number, maxDim: number) {
        this.isH = isH; this.pos = pos; this.fromStart = fromStart;
        this.delay = delay; this.speed = RIBBON_SPEED;
        this.length = RIBBON_LENGTH; this.thickness = CELL;
        this.maxDim = maxDim;
        this.head = fromStart ? -this.length : maxDim + this.length;
        this.alive = true;
      }

      update(dt: number) {
        if (this.delay > 0) { this.delay -= dt; return; }
        const move = this.speed * dt * 60;
        this.head += this.fromStart ? move : -move;
        const tail = this.head + (this.fromStart ? -this.length : this.length);

        // 丝带尾部经过后留下痕迹
        if (this.isH) {
          const y = this.pos;
          if (this.fromStart) {
            for (let px = 0; px <= Math.floor(tail / CELL); px++) {
              const key = `${px},${y}`;
              if (allPixels.has(key)) traces.set(key, 1);
            }
          } else {
            for (let px = Math.ceil(tail / CELL); px < DATA_COLS; px++) {
              const key = `${px},${y}`;
              if (allPixels.has(key)) traces.set(key, 1);
            }
          }
        } else {
          const x = this.pos;
          if (this.fromStart) {
            for (let py = 0; py <= Math.floor(tail / CELL); py++) {
              const key = `${x},${py}`;
              if (allPixels.has(key)) traces.set(key, 1);
            }
          } else {
            for (let py = Math.ceil(tail / CELL); py < DATA_ROWS; py++) {
              const key = `${x},${py}`;
              if (allPixels.has(key)) traces.set(key, 1);
            }
          }
        }

        if (this.fromStart && tail > this.maxDim + 10) this.alive = false;
        else if (!this.fromStart && this.head < -10) this.alive = false;
      }

      draw(c: CanvasRenderingContext2D) {
        if (this.delay > 0) return;
        const tail = this.head + (this.fromStart ? -this.length : this.length);
        c.lineCap = "butt";
        c.strokeStyle = "#fff";
        c.lineWidth = this.thickness;

        if (this.isH) {
          const y = (this.pos - VIEW_Y) * CELL + CELL / 2;
          const tailX = tail - VIEW_X * CELL;
          const headX = this.head - VIEW_X * CELL;
          c.beginPath(); c.moveTo(tailX, y); c.lineTo(headX, y); c.stroke();
        } else {
          const x = (this.pos - VIEW_X) * CELL + CELL / 2;
          const tailY = tail - VIEW_Y * CELL;
          const headY = this.head - VIEW_Y * CELL;
          c.beginPath(); c.moveTo(x, tailY); c.lineTo(x, headY); c.stroke();
        }
      }
    }

    // 创建丝带
    const ribbons: Ribbon[] = [];
    optimalRows.forEach((row, i) => {
      ribbons.push(new Ribbon(true, row, i % 2 === 0, i * ROW_DELAY, fullWidth));
    });
    optimalCols.forEach((col, i) => {
      ribbons.push(new Ribbon(false, col, i % 2 === 0, optimalRows.length * ROW_DELAY + i * COL_DELAY, fullHeight));
    });

    let lastTime = 0;
    let animId: number;

    function drawGrid(opacity: number) {
      if (opacity <= 0) return;
      ctx.strokeStyle = `rgba(255,255,255,${opacity * 0.3})`;
      ctx.lineWidth = 1;
      for (let x = 0; x <= VIEW_COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, CANVAS_H); ctx.stroke();
      }
      for (let y = 0; y <= VIEW_ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(CANVAS_W, y * CELL); ctx.stroke();
      }
    }

    function draw() {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, CANVAS_W, CANVAS_H); ctx.clip();

      drawGrid(gridOpacity);

      for (const [key] of traces) {
        const [x, y] = key.split(",").map(Number);
        const vx = (x - VIEW_X) * CELL;
        const vy = (y - VIEW_Y) * CELL;
        if (vx >= -CELL && vx < CANVAS_W + CELL && vy >= -CELL && vy < CANVAS_H + CELL) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(vx, vy, CELL, CELL);
        }
      }

      for (const r of ribbons) r.draw(ctx);
      ctx.restore();
    }

    function update(time: number) {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
      lastTime = time;

      if (animPhase === 0) {
        gridOpacity += dt * GRID_FADE_SPEED;
        if (gridOpacity >= 1) { gridOpacity = 1; animPhase = 1; }
      } else if (animPhase === 1) {
        let anyAlive = false;
        for (const r of ribbons) {
          r.update(dt);
          if (r.alive || r.delay > 0) anyAlive = true;
        }
        if (!anyAlive) {
          for (const key of allPixels) traces.set(key, 1);
          animPhase = 2;
        }
      } else if (animPhase === 2) {
        gridOpacity -= dt * GRID_FADE_SPEED;
        if (gridOpacity <= 0) {
          gridOpacity = 0;
          animPhase = 3;
          setTimeout(() => setPhase("fading"), 200);
        }
      }

      draw();

      if (animPhase < 3) {
        animId = requestAnimationFrame(update);
      }
    }

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, []);

  // 渐变完成后显示登录卡片
  useEffect(() => {
    if (phase === "fading") {
      const timer = setTimeout(() => setPhase("done"), 650);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const { data: tokenData } = await login(values);
      localStorage.setItem("admin_token", tokenData.access);

      let user;
      try {
        const res = await getAdminMe();
        user = res.data;
      } catch {
        localStorage.removeItem("admin_token");
        message.error("权限不足，仅管理员可登录");
        return;
      }

      if (user.must_change_password) {
        oldPasswordRef.current = values.password;
        tokenRef.current = { access: tokenData.access, refresh: tokenData.refresh, username: user.username };
        setDarkMode(true);
        setMustChangePassword(true);
        return;
      }

      setAuth(tokenData.access, tokenData.refresh, user.username);
      message.success("登录成功");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      message.error(detail || "登录失败，请检查账号密码");
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (values: { new_password: string; confirm: string }) => {
    if (values.new_password !== values.confirm) {
      message.error("两次输入的密码不一致");
      return;
    }
    setChangingPw(true);
    try {
      await changePassword({
        old_password: oldPasswordRef.current,
        new_password: values.new_password,
      });
      const { access, refresh, username } = tokenRef.current;
      setAuth(access, refresh, username);
      message.success("密码修改成功");
      // 先过渡回白色主题，再跳转
      setDarkMode(false);
      setTimeout(() => navigate("/dashboard", { replace: true }), 700);
    } catch (err: any) {
      const detail = err.response?.data?.error;
      message.error(detail || "密码修改失败");
    } finally {
      setChangingPw(false);
    }
  };

  const layoutStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minHeight: "100vh",
    paddingTop: `max(40px, calc(38vh - ${CANVAS_H / 2}px))`,
    paddingBottom: 40,
  };

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "auto" }}>
      {/* 底层：静态 ONES Logo + 登录卡片 */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: darkMode ? "#000" : "#fff",
        transition: "background 0.6s ease",
      }}>
        <div style={layoutStyle}>
          {/* 静态 Logo — 与 Canvas 完全对齐 */}
          <svg
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ flexShrink: 0 }}
          >
            {onesData.map((row, y) =>
              row.map((v, x) =>
                v ? (
                  <rect
                    key={`${x}-${y}`}
                    x={(x - VIEW_X) * CELL}
                    y={(y - VIEW_Y) * CELL}
                    width={CELL}
                    height={CELL}
                    fill={darkMode ? "#fff" : "#222"}
                    style={{ transition: "fill 0.6s ease" }}
                  />
                ) : null,
              ),
            )}
          </svg>

          {/* Admin 标签 + 登录卡片 */}
          <div
            style={{
              marginTop: 24,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              opacity: phase === "done" ? 1 : 0,
              transform: phase === "done" ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.3s ease, transform 0.3s ease",
            }}
          >
            <div
              style={{
                fontSize: 13,
                color: darkMode ? "#666" : "#999",
                letterSpacing: 2,
                marginBottom: 32,
                transition: "color 0.6s ease",
              }}
            >
              Admin
            </div>
            <ConfigProvider theme={darkMode ? { algorithm: antTheme.darkAlgorithm } : undefined}>
              <style>{`
                .login-card-transition,
                .login-card-transition *,
                .login-card-transition *::before,
                .login-card-transition *::after {
                  transition: background-color 0.6s ease, color 0.6s ease,
                              border-color 0.6s ease, box-shadow 0.6s ease !important;
                }
                .login-card-transition input,
                .login-card-transition .ant-input-password input {
                  color: ${darkMode ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.88)"} !important;
                  background: transparent !important;
                }
                .login-card-transition input::placeholder {
                  color: ${darkMode ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)"} !important;
                }
                .login-card-transition .ant-input-prefix {
                  color: ${darkMode ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)"} !important;
                }
              `}</style>
              <Card className="login-card-transition" style={{
                width: 380,
                border: darkMode ? "1px solid #333" : "1px solid #eee",
                boxShadow: "none",
                background: darkMode ? "#141414" : "#fff",
              }}>
                {!mustChangePassword ? (
                  <Form onFinish={onFinish} size="large">
                    <Form.Item
                      name="username"
                      rules={[{ required: true, message: "请输入用户名" }]}
                    >
                      <Input prefix={<UserOutlined />} placeholder="用户名" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      rules={[{ required: true, message: "请输入密码" }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0 }}>
                      <Button type="primary" htmlType="submit" block loading={loading}>
                        登录
                      </Button>
                    </Form.Item>
                  </Form>
                ) : (
                  <Form onFinish={onChangePassword} size="large">
                    <div style={{ textAlign: "center", marginBottom: 16, color: darkMode ? "#aaa" : "#666", fontSize: 14, transition: "color 0.6s ease" }}>
                      首次登录，请设置新密码
                    </div>
                    <Form.Item
                      name="new_password"
                      rules={[{ required: true, message: "请输入新密码" }, { min: 6, message: "密码至少6位" }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="新密码" />
                    </Form.Item>
                    <Form.Item
                      name="confirm"
                      rules={[{ required: true, message: "请确认新密码" }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="确认新密码" />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0 }}>
                      <Button type="primary" htmlType="submit" block loading={changingPw}>
                        确认修改
                      </Button>
                    </Form.Item>
                  </Form>
                )}
              </Card>
            </ConfigProvider>
          </div>
        </div>
      </div>

      {/* 黑色覆盖层：Canvas 动画 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#000",
          zIndex: 2,
          opacity: phase === "animating" ? 1 : 0,
          transition: "opacity 0.6s ease",
          pointerEvents: phase === "animating" ? "auto" : "none",
        }}
      >
        <div style={layoutStyle}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ flexShrink: 0 }}
          />
        </div>
      </div>
    </div>
  );
}
