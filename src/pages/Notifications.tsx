import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Input,
  Button,
  Modal,
  Form,
  Select,
  Radio,
  message,
  Space,
  Popconfirm,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import {
  getNotifications,
  sendNotification,
  broadcastNotification,
  deleteNotification,
  getUsers,
  getTenants,
  type AdminNotification,
  type PageParams,
} from "../utils/api";

const typeColors: Record<string, string> = {
  system: "blue",
  execution: "orange",
  payment: "green",
  announcement: "purple",
};

const typeLabels: Record<string, string> = {
  system: "系统",
  execution: "执行",
  payment: "支付",
  announcement: "公告",
};

type TargetMode = "users" | "tenant" | "broadcast";

export default function Notifications() {
  const [data, setData] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [targetMode, setTargetMode] = useState<TargetMode>("broadcast");
  const [users, setUsers] = useState<{ value: number; label: string }[]>([]);
  const [tenants, setTenants] = useState<{ value: string; label: string }[]>([]);
  const [form] = Form.useForm();

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getNotifications({ page: p, search: s } as PageParams)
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

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
      message.success("已删除");
      fetchData();
    } catch {
      message.error("删除失败");
    }
  };

  const openSendModal = async () => {
    setModalOpen(true);
    form.resetFields();
    setTargetMode("broadcast");

    // Load users and tenants for selectors
    try {
      const [usersRes, tenantsRes] = await Promise.all([
        getUsers({ page_size: 500 }),
        getTenants({ page_size: 100 }),
      ]);
      setUsers(
        usersRes.data.results.map((u: { id: number; username: string }) => ({
          value: u.id,
          label: u.username,
        }))
      );
      setTenants(
        tenantsRes.data.results.map((t: { id: string; name: string }) => ({
          value: t.id,
          label: t.name,
        }))
      );
    } catch {
      // ignore — selectors will just be empty
    }
  };

  const handleSend = async () => {
    try {
      const values = await form.validateFields();
      setSending(true);

      const payload = {
        notification_type: values.notification_type,
        title: values.title,
        content: values.content || "",
        link: values.link || "",
      };

      if (targetMode === "users") {
        await sendNotification({ ...payload, user_ids: values.user_ids });
      } else if (targetMode === "tenant") {
        await broadcastNotification({ ...payload, tenant_id: values.tenant_id });
      } else {
        await broadcastNotification({ ...payload, broadcast: true });
      }

      message.success("通知发送成功");
      setModalOpen(false);
      fetchData(1);
    } catch {
      message.error("发送失败");
    } finally {
      setSending(false);
    }
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      width: 90,
      render: (v: string) => v.slice(0, 8),
    },
    {
      title: "类型",
      dataIndex: "notification_type",
      width: 80,
      render: (v: string) => (
        <Tag color={typeColors[v] ?? "default"}>{typeLabels[v] ?? v}</Tag>
      ),
    },
    {
      title: "标题",
      dataIndex: "title",
      ellipsis: true,
    },
    {
      title: "接收者",
      dataIndex: "recipient_username",
      width: 120,
    },
    {
      title: "已读",
      dataIndex: "is_read",
      width: 70,
      render: (v: boolean) =>
        v ? <Tag color="green">已读</Tag> : <Tag color="orange">未读</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "操作",
      width: 70,
      render: (_: unknown, record: AdminNotification) => (
        <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id)}>
          <Button type="text" size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>
          通知管理
        </h2>
        <Space>
          <Input.Search
            placeholder="搜索标题/内容/用户"
            allowClear
            onSearch={handleSearch}
            style={{ width: 260 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openSendModal}>
            发送通知
          </Button>
        </Space>
      </div>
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

      <Modal
        title="发送通知"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSend}
        confirmLoading={sending}
        okText="发送"
        cancelText="取消"
        width={520}
      >
        <Form form={form} layout="vertical" initialValues={{ notification_type: "announcement" }}>
          <Form.Item
            name="notification_type"
            label="通知类型"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: "announcement", label: "公告" },
                { value: "system", label: "系统" },
                { value: "execution", label: "执行" },
                { value: "payment", label: "支付" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: "请输入标题" }]}
          >
            <Input maxLength={200} />
          </Form.Item>
          <Form.Item name="content" label="内容">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="link" label="跳转链接">
            <Input placeholder="如 /projects/123" />
          </Form.Item>
          <Form.Item label="发送目标">
            <Radio.Group
              value={targetMode}
              onChange={(e) => setTargetMode(e.target.value)}
            >
              <Radio value="broadcast">全站广播</Radio>
              <Radio value="tenant">指定租户</Radio>
              <Radio value="users">指定用户</Radio>
            </Radio.Group>
          </Form.Item>
          {targetMode === "users" && (
            <Form.Item
              name="user_ids"
              label="选择用户"
              rules={[{ required: true, message: "请选择用户" }]}
            >
              <Select
                mode="multiple"
                showSearch
                optionFilterProp="label"
                options={users}
                placeholder="搜索并选择用户"
              />
            </Form.Item>
          )}
          {targetMode === "tenant" && (
            <Form.Item
              name="tenant_id"
              label="选择租户"
              rules={[{ required: true, message: "请选择租户" }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={tenants}
                placeholder="选择租户"
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
}
