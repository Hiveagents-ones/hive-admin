import { useEffect, useState } from "react";
import { Table, Tag } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getAssistantMemories, type AdminAssistantMemory } from "../utils/api";

const entryTypeColors: Record<string, string> = {
  conversation: "blue",
  summary: "green",
  fact: "orange",
};

const roleColors: Record<string, string> = {
  user: "blue",
  assistant: "green",
};

export default function AssistantMemories() {
  const [data, setData] = useState<AdminAssistantMemory[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchData = (p = page) => {
    setLoading(true);
    getAssistantMemories({ page: p })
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
    { title: "ID", dataIndex: "id", width: 70 },
    { title: "Session ID", dataIndex: "session_id", width: 140, ellipsis: true },
    {
      title: "类型",
      dataIndex: "entry_type",
      width: 100,
      render: (v: string) => (
        <Tag color={entryTypeColors[v] ?? "default"}>{v}</Tag>
      ),
    },
    {
      title: "角色",
      dataIndex: "role",
      width: 100,
      render: (v: string) => (
        <Tag color={roleColors[v] ?? "default"}>{v}</Tag>
      ),
    },
    { title: "内容预览", dataIndex: "content_preview", ellipsis: true },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (text: string) => dayjs(text).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <h2 style={{ margin: 0, marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>
        助手记忆管理
      </h2>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 20,
          showSizeChanger: false,
          showTotal: (t) => `共 ${t} 条`,
        }}
        onChange={handleTableChange}
        size="small"
      />
    </>
  );
}
