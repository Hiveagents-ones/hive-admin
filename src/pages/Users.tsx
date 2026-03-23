import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Switch, Button, Modal, Form, Space, Popconfirm, Typography, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined } from "@ant-design/icons";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getUsers, createUser, updateUser, deleteUser, type AdminUser } from "../utils/api";

export default function Users() {
  const [data, setData] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  // 新增
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [createdUsername, setCreatedUsername] = useState("");
  const [createForm] = Form.useForm();

  // 编辑
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editForm] = Form.useForm();

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getUsers({ page: p, search: s })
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

  // ---- 新增 ----
  const handleCreate = async (values: { username: string; email?: string; is_staff?: boolean }) => {
    setCreating(true);
    try {
      const { data: res } = await createUser({ ...values, is_active: true });
      setCreateOpen(false);
      createForm.resetFields();
      setCreatedUsername(res.username);
      setGeneratedPassword(res.generated_password);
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

  const copyPassword = () => {
    if (generatedPassword) {
      const text = `用户名：${createdUsername}\n密码：${generatedPassword}\n请登录后修改密码。`;
      navigator.clipboard.writeText(text);
      message.success("已复制到剪贴板");
    }
  };

  // ---- 编辑 ----
  const openEdit = (record: AdminUser) => {
    setEditingUser(record);
    editForm.setFieldsValue({
      username: record.username,
      email: record.email,
      is_staff: record.is_staff,
      is_active: record.is_active,
    });
    setEditOpen(true);
  };

  const handleEdit = async (values: { username: string; email: string; is_staff: boolean; is_active: boolean }) => {
    if (!editingUser) return;
    setEditing(true);
    try {
      await updateUser(editingUser.id, values);
      message.success("更新成功");
      setEditOpen(false);
      fetchData();
    } catch (e: unknown) {
      const err = e as { response?: { data?: Record<string, string[]> } };
      const detail = err.response?.data;
      if (detail) {
        const first = Object.values(detail)[0];
        message.error(Array.isArray(first) ? first[0] : String(first));
      } else {
        message.error("更新失败");
      }
    } finally {
      setEditing(false);
    }
  };

  // ---- 删除 ----
  const handleDelete = async (record: AdminUser) => {
    try {
      await deleteUser(record.id);
      message.success(`用户 ${record.username} 已删除`);
      fetchData();
    } catch {
      message.error("删除失败");
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 50 },
    { title: "用户名", dataIndex: "username", width: 120, ellipsis: true },
    { title: "邮箱", dataIndex: "email", width: 160, ellipsis: true, render: (v: string) => v || "-" },
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 150,
      ellipsis: true,
      render: (v: string | null, record: AdminUser) =>
        v && record.tenant_id
          ? <Link to={`/tenants/${record.tenant_id}`}>{v}</Link>
          : <span style={{ color: "#ccc" }}>无</span>,
    },
    {
      title: "角色",
      dataIndex: "tenant_role",
      width: 70,
      render: (v: string | null) => v ? <Tag>{v}</Tag> : "-",
    },
    {
      title: "Staff",
      dataIndex: "is_staff",
      width: 60,
      render: (v: boolean) => v ? <Tag color="blue">是</Tag> : null,
    },
    {
      title: "状态",
      dataIndex: "is_active",
      width: 60,
      render: (v: boolean) => v ? <Tag color="green">启用</Tag> : <Tag color="red">禁用</Tag>,
    },
    {
      title: "注册时间",
      dataIndex: "date_joined",
      width: 100,
      render: (v: string) => dayjs(v).format("YY-MM-DD HH:mm"),
    },
    {
      title: "最后登录",
      dataIndex: "last_login",
      width: 90,
      render: (v: string | null) => v ? dayjs(v).format("MM-DD HH:mm") : "-",
    },
    {
      title: "操作",
      width: 80,
      fixed: "right" as const,
      render: (_: unknown, record: AdminUser) => (
        <Space size={0}>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="确认删除"
            description={`确定要删除用户 ${record.username} 吗？`}
            onConfirm={() => handleDelete(record)}
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>用户管理</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <Input.Search
            placeholder="搜索用户名/邮箱"
            allowClear
            onSearch={handleSearch}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            新增用户
          </Button>
        </div>
      </div>

      {/* 新增用户弹窗 */}
      <Modal
        title="新增用户"
        open={createOpen}
        onCancel={() => { setCreateOpen(false); createForm.resetFields(); }}
        onOk={() => createForm.submit()}
        confirmLoading={creating}
        okText="创建"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate} style={{ marginTop: 16 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: "请输入用户名" }]}>
            <Input placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="可选" />
          </Form.Item>
          <Form.Item name="is_staff" label="管理员权限" valuePropName="checked" initialValue={false}>
            <Switch checkedChildren="Staff" unCheckedChildren="普通" />
          </Form.Item>
        </Form>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          密码将自动生成，创建后展示给管理员。用户首次登录需修改密码。
        </Typography.Text>
      </Modal>

      {/* 密码展示弹窗 */}
      <Modal
        title="用户创建成功"
        open={!!generatedPassword}
        onOk={() => setGeneratedPassword(null)}
        onCancel={() => setGeneratedPassword(null)}
        okText="确认"
        cancelButtonProps={{ style: { display: "none" } }}
      >
        <div style={{ margin: "16px 0" }}>
          <p>用户已创建，点击复制后可直接发送给用户：</p>
          <div style={{
            position: "relative",
            padding: "12px 16px", background: "#f5f5f5", borderRadius: 6,
            fontFamily: "monospace", fontSize: 14, lineHeight: 1.8,
            whiteSpace: "pre-wrap", wordBreak: "break-all",
          }}>
            {`用户名：${createdUsername}\n密码：${generatedPassword}\n请登录后修改密码。`}
            <Button
              icon={<CopyOutlined />}
              size="small"
              onClick={copyPassword}
              style={{ position: "absolute", top: 8, right: 8 }}
            >
              复制
            </Button>
          </div>
          <Typography.Text type="warning" style={{ display: "block", marginTop: 12, fontSize: 12 }}>
            此密码仅显示一次，关闭后无法再次查看。
          </Typography.Text>
        </div>
      </Modal>

      {/* 编辑用户弹窗 */}
      <Modal
        title={`编辑用户 - ${editingUser?.username ?? ""}`}
        open={editOpen}
        onCancel={() => { setEditOpen(false); setEditingUser(null); }}
        onOk={() => editForm.submit()}
        confirmLoading={editing}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit} style={{ marginTop: 16 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: "请输入用户名" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="可选" />
          </Form.Item>
          <Form.Item name="is_staff" label="管理员权限" valuePropName="checked">
            <Switch checkedChildren="Staff" unCheckedChildren="普通" />
          </Form.Item>
          <Form.Item name="is_active" label="状态" valuePropName="checked">
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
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
        scroll={{ x: 940 }}
      />
    </>
  );
}
