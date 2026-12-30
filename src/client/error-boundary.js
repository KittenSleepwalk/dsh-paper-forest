import React from "react";

const h = React.createElement;

/**
 * 控制台/页面级错误边界。
 * React 只在渲染与生命周期阶段把异常交给这里；事件回调与异步任务仍需各自兜底。
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error: error ?? new Error("Unknown render error") };
  }

  componentDidCatch(error, info) {
    try {
      this.props.onError?.(error, info);
    } catch {
      // Logging must never turn one failure into two.
    }
  }

  reset() {
    const { onReset } = this.props;
    if (typeof onReset === "function") {
      onReset();
      return;
    }
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const message = error?.message || String(error);
    return h(
      "div",
      { className: "pf-crash", role: "alert" },
      h("div", { className: "pf-crash-card" },
        h("div", { className: "pf-crash-mark", "aria-hidden": "true" }, "!"),
        h("h2", null, this.props.title || "这个区域出了点问题"),
        h("p", null, this.props.description || "页面渲染时遇到异常。可以先重试；如果仍然失败，请切换到其他页面。"),
        h("p", { className: "pf-crash-detail" }, message),
        h(
          "button",
          { type: "button", className: "pf-btn pf-btn-primary pf-btn-md", onClick: this.reset },
          this.props.resetLabel || "重试",
        ),
      ),
    );
  }
}
