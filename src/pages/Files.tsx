import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getFiles, type AdminFile } from "../utils/api";

const contentStatusColors: Record<string, string> = {
  pending: "default",
  processing: "processing",
  ready: "success",
  failed: "error",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Files() {
  const [data, setData] = useState<AdminFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getFiles({ page: p, search: s })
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

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchData(1, value);
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "项目",
      dataIndex: "project_name",
      width: 140,
      render: (v: string | null, record: AdminFile) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : "-",
    },
    { title: "文件名", dataIndex: "name", ellipsis: true },
    {
      title: "类型",
      dataIndex: "file_type",
      width: 90,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "大小",
      dataIndex: "size",
      width: 100,
      render: (v: number) => formatSize(v),
    },
    {
      title: "内容状态",
      dataIndex: "content_status",
      width: 100,
      render: (v: string) => <Tag color={contentStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "URL",
      dataIndex: "url",
      width: 80,
      render: (v: string) =>
        v ? (
          <a href={v} target="_blank" rel="noopener noreferrer">
            链接
          </a>
        ) : (
          "-"
        ),
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>文件管理</h2>
        <Input.Search
          placeholder="搜索文件名"
          allowClear
          onSearch={handleSearch}
          style={{ width: 260 }}
        />
      </div>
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
