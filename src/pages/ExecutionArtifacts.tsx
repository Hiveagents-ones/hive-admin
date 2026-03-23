import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getExecutionArtifacts, type AdminExecutionArtifact } from "../utils/api";

const artifactTypeColors: Record<string, string> = {
  code: "blue",
  config: "orange",
  document: "green",
  test: "purple",
  style: "magenta",
  asset: "cyan",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ExecutionArtifacts() {
  const [data, setData] = useState<AdminExecutionArtifact[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getExecutionArtifacts({ page: p, search: s })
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
    {
      title: "执行轮次",
      dataIndex: "execution_round_id",
      width: 110,
      render: (v: string) => <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link>,
    },
    { title: "文件路径", dataIndex: "file_path", ellipsis: true },
    { title: "文件名", dataIndex: "file_name", width: 160, ellipsis: true },
    {
      title: "类型",
      dataIndex: "artifact_type",
      width: 100,
      render: (v: string) => (
        <Tag color={artifactTypeColors[v] ?? "default"}>{v}</Tag>
      ),
    },
    { title: "语言", dataIndex: "language", width: 100 },
    {
      title: "大小",
      dataIndex: "size_bytes",
      width: 100,
      render: (v: number) => formatSize(v),
    },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 140,
      render: (v: string | null) => v ?? "-",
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
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>执行产物</h2>
        <Input.Search
          placeholder="搜索文件路径/文件名"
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
