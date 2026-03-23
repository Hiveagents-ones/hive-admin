import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getPreviewSessions, type AdminPreviewSession } from "../utils/api";

const statusColors: Record<string, string> = {
  pending: "default",
  building: "orange",
  running: "green",
  stopped: "default",
  error: "red",
};

export default function PreviewSessions() {
  const [data, setData] = useState<AdminPreviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchData = (p = page) => {
    setLoading(true);
    getPreviewSessions({ page: p })
      .then(({ data: res }) => {
        setData(res.results);
        setTotal(res.count);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const p = pagination.current ?? 1;
    setPage(p);
    fetchData(p);
  };

  const columns = [
    {
      title: "执行轮次",
      dataIndex: "execution_round_id",
      width: 110,
      render: (v: string) => <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link>,
    },
    { title: "Preview Hash", dataIndex: "preview_hash", width: 140, ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => (
        <Tag color={statusColors[v] ?? "default"}>{v}</Tag>
      ),
    },
    {
      title: "类型",
      dataIndex: "preview_type",
      width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "容器 IP",
      dataIndex: "container_ip",
      width: 130,
      render: (v: string | null) => v ?? "-",
    },
    {
      title: "端口",
      dataIndex: "exposed_port",
      width: 80,
    },
    {
      title: "预览链接",
      dataIndex: "preview_url",
      ellipsis: true,
      render: (v: string) =>
        v ? (
          <a href={v} target="_blank" rel="noopener noreferrer">
            {v}
          </a>
        ) : (
          "-"
        ),
    },
    {
      title: "启动时间",
      dataIndex: "started_at",
      width: 150,
      render: (v: string | null) => (v ? dayjs(v).format("YYYY-MM-DD HH:mm") : "-"),
    },
    {
      title: "过期时间",
      dataIndex: "expires_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <h2 style={{ margin: 0, marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>预览会话</h2>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ current: page, total, pageSize: 20, showSizeChanger: false, showTotal: (t) => `共 ${t} 条` }}
        onChange={handleTableChange}
        size="small"
      />
    </>
  );
}
