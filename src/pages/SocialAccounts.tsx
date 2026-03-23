import { useEffect, useState } from "react";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getSocialAccounts, type AdminSocialAccount } from "../utils/api";

const providerColors: Record<string, string> = {
  wechat: "green",
  github: "default",
  qq: "blue",
  firebase: "orange",
};

export default function SocialAccounts() {
  const [data, setData] = useState<AdminSocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getSocialAccounts({ page: p, search: s })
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
    { title: "用户名", dataIndex: "username", width: 140, ellipsis: true },
    {
      title: "平台",
      dataIndex: "provider",
      width: 100,
      render: (v: string) => <Tag color={providerColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "平台 UID", dataIndex: "provider_uid", width: 200, ellipsis: true },
    {
      title: "Union ID",
      dataIndex: "union_id",
      width: 200,
      ellipsis: true,
      render: (v: string | null) => v ?? "-",
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>社交账号</h2>
        <Input.Search
          placeholder="搜索用户名 / 平台 UID"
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
        scroll={{ x: 800 }}
      />
    </>
  );
}
