import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getDesignSessions, type AdminDesignSession } from "../utils/api";

const statusColors: Record<string, string> = {
  active: "green",
  completed: "blue",
  archived: "default",
};

export default function DesignSessions() {
  const [data, setData] = useState<AdminDesignSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchData = (p = page) => {
    setLoading(true);
    getDesignSessions({ page: p })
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
      title: "ID",
      dataIndex: "id",
      width: 100,
      render: (v: string) => v.slice(0, 8),
    },
    {
      title: "项目",
      dataIndex: "project_name",
      ellipsis: true,
      render: (v: string | null, record: AdminDesignSession) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 100,
      render: (v: string) => <Tag color={statusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "版本",
      dataIndex: "version",
      width: 70,
    },
    {
      title: "流式",
      dataIndex: "is_streaming",
      width: 90,
      render: (v: boolean) =>
        v ? <Tag color="red">streaming</Tag> : <Tag>idle</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "更新时间",
      dataIndex: "updated_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <h2 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>设计会话</h2>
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
