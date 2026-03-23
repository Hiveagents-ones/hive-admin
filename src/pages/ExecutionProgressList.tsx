import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Progress } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getExecutionProgress, type AdminExecutionProgress } from "../utils/api";

export default function ExecutionProgressList() {
  const [data, setData] = useState<AdminExecutionProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchData = (p = page) => {
    setLoading(true);
    getExecutionProgress({ page: p })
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
      render: (v: string) =>
        v ? <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link> : "-",
    },
    { title: "当前阶段", dataIndex: "current_phase", width: 120, ellipsis: true },
    { title: "当前 Agent", dataIndex: "current_agent", width: 140, ellipsis: true },
    {
      title: "进度",
      dataIndex: "progress_percent",
      width: 180,
      render: (v: number) => <Progress percent={v} size="small" />,
    },
    {
      title: "任务完成",
      key: "tasks",
      width: 100,
      render: (_: unknown, record: AdminExecutionProgress) =>
        `${record.completed_tasks}/${record.total_tasks}`,
    },
    {
      title: "需求完成",
      key: "requirements",
      width: 100,
      render: (_: unknown, record: AdminExecutionProgress) =>
        `${record.completed_requirements}/${record.total_requirements}`,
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
      <h2 style={{ margin: 0, marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>执行进度</h2>
      <Table
        rowKey="execution_round_id"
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
