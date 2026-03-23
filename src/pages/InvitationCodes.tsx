import { useEffect, useState } from "react";
import { Table, Tag, Input, Button, Modal, Form, InputNumber, DatePicker, Space, Popconfirm, message } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import {
  getInvitationCodes,
  createInvitationCode,
  deleteInvitationCode,
  type AdminInvitationCode,
} from "../utils/api";

export default function InvitationCodes() {
  const [data, setData] = useState<AdminInvitationCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm] = Form.useForm();

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getInvitationCodes({ page: p, search: s })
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

  const handleCreate = async (values: { code: string; max_uses: number; expires_at?: dayjs.Dayjs }) => {
    setCreating(true);
    try {
      await createInvitationCode({
        code: values.code,
        max_uses: values.max_uses,
        expires_at: values.expires_at ? values.expires_at.toISOString() : null,
      });
      message.success("邀请码创建成功");
      setCreateOpen(false);
      createForm.resetFields();
      fetchData(1);
    } catch (e: unknown) {
      const err = e as { response?: { data?: Record<string, string[]> } };
      const detail = err.response?.data;
      if (detail) {
        const first = Object.values(detail)[0];
        message.error(Array.isArray(first) ? first[0] : String(first));
      } else {
        message.error("创建失败");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (record: AdminInvitationCode) => {
    try {
      await deleteInvitationCode(record.id);
      message.success(`邀请码 ${record.code} 已删除`);
      fetchData();
    } catch {
      message.error("删除失败");
    }
  };

  const columns = [
    { title: "邀请码", dataIndex: "code", width: 200, ellipsis: true },
    { title: "最大使用次数", dataIndex: "max_uses", width: 120 },
    { title: "已使用次数", dataIndex: "used_count", width: 110 },
    {
      title: "启用",
      dataIndex: "is_active",
      width: 80,
      render: (v: boolean) => v ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag>,
    },
    {
      title: "有效",
      dataIndex: "is_valid",
      width: 80,
      render: (v: boolean) => v ? <Tag color="green">有效</Tag> : <Tag color="red">无效</Tag>,
    },
    {
      title: "过期时间",
      dataIndex: "expires_at",
      width: 160,
      render: (v: string | null) => v ? dayjs(v).format("YYYY-MM-DD HH:mm") : "-",
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "操作",
      width: 70,
      fixed: "right" as const,
      render: (_: unknown, record: AdminInvitationCode) => (
        <Popconfirm
          title="确认删除"
          description={`确定要删除邀请码 ${record.code} 吗？`}
          onConfirm={() => handleDelete(record)}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>邀请码管理</h2>
        <Space>
          <Input.Search
            placeholder="搜索邀请码"
            allowClear
            onSearch={handleSearch}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            创建邀请码
          </Button>
        </Space>
      </div>

      <Modal
        title="创建邀请码"
        open={createOpen}
        onCancel={() => { setCreateOpen(false); createForm.resetFields(); }}
        onOk={() => createForm.submit()}
        confirmLoading={creating}
        okText="创建"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate} style={{ marginTop: 16 }}>
          <Form.Item name="code" label="邀请码" rules={[{ required: true, message: "请输入邀请码" }]}>
            <Input placeholder="请输入邀请码" />
          </Form.Item>
          <Form.Item name="max_uses" label="最大使用次数" rules={[{ required: true, message: "请输入最大使用次数" }]}>
            <InputNumber min={1} style={{ width: "100%" }} placeholder="请输入最大使用次数" />
          </Form.Item>
          <Form.Item name="expires_at" label="过期时间">
            <DatePicker showTime style={{ width: "100%" }} placeholder="可选，不填则永不过期" />
          </Form.Item>
        </Form>
      </Modal>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ current: page, total, pageSize: 20, showSizeChanger: false, showTotal: (t) => `共 ${t} 条` }}
        onChange={handleTableChange}
        size="small"
        scroll={{ x: 980 }}
      />
    </>
  );
}
