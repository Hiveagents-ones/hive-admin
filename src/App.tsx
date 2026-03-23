import { ConfigProvider } from "antd";
import { RouterProvider } from "react-router-dom";
import zhCN from "antd/locale/zh_CN";
import onesTheme from "./theme";
import router from "./router";

export default function App() {
  return (
    <ConfigProvider locale={zhCN} theme={onesTheme}>
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
