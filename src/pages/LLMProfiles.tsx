import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Modal,
  Input,
  Select,
  Form,
  message,
  Space,
  Tooltip,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import {
  getLLMProfiles,
  createLLMProfile,
  updateLLMProfile,
  deleteLLMProfile,
  testLLMProfile,
  type AdminLLMProfile,
} from "../utils/api";

const PROVIDER_OPTIONS = [
  "dashscope",
  "anthropic",
  "openai",
  "openai_compatible",
  "siliconflow",
  "minimax",
  "minimax-image",
  "zhipu",
];

export default function LLMProfiles() {
  const [data, setData] = useState<AdminLLMProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminLLMProfile | null>(null);
  const [form] = Form.useForm();

  const fetchData = () => {
    setLoading(true);
    getLLMProfiles({ page: 1 })
      .then(({ data: res }) => setData(res.results))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ provider: "dashscope" });
    setModalOpen(true);
  };

  const openEdit = (row: AdminLLMProfile) => {
    setEditing(row);
    form.setFieldsValue({
      name: row.name,
      provider: row.provider,
      base_url: row.base_url,
      default_model_id: row.default_model_id,
      description: row.description,
      api_key: "",
    });
    setModalOpen(true);
  };

  const submit = async () => {
    const vals = await form.validateFields();
    try {
      if (editing) {
        await updateLLMProfile(editing.id, vals);
        message.success("已更新");
      } else {
        await createLLMProfile(vals);
        message.success("已创建");
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error("保存失败");
    }
  };

  const onTest = async (id: number) => {
    const hide = message.loading("测试中...", 0);
    try {
      const { data: res } = await testLLMProfile(id);
      hide();
      if (res.ok) {
        message.success(`连通 (HTTP ${res.status})`);
      } else {
        message.warning(
          `不通 (HTTP ${res.status ?? "-"}): ${res.detail.slice(0, 120)}`,
        );
      }
    } catch {
      hide();
      message.error("测试请求失败");
    }
  };

  const onDelete = (row: AdminLLMProfile) => {
    if (row.config_count > 0) {
      Modal.warning({
        title: "无法删除",
        content: `该 Profile 仍被 ${row.config_count} 条 LLMConfig 引用。请先在「LLM 配置」页面把它们改绑其他 profile 或解绑后再来删除。`,
      });
      return;
    }
    Modal.confirm({
      title: `确认删除 Profile "${row.name}"?`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        await deleteLLMProfile(row.id);
        message.success("已删除");
        fetchData();
      },
    });
  };

  const columns: ColumnsType<AdminLLMProfile> = [
    {
      title: "名称",
      dataIndex: "name",
      width: 180,
      render: (v: string) => <strong>{v}</strong>,
    },
    {
      title: "Provider",
      dataIndex: "provider",
      width: 130,
      render: (v: string) => <Tag color="geekblue">{v}</Tag>,
    },
    {
      title: "Default Model",
      dataIndex: "default_model_id",
      width: 200,
      render: (v: string) => v || "-",
    },
    { title: "Base URL", dataIndex: "base_url", ellipsis: true },
    {
      title: "Key",
      dataIndex: "api_key_set",
      width: 70,
      render: (v: boolean) =>
        v ? <Tag color="green">已设</Tag> : <Tag color="red">未设</Tag>,
    },
    {
      title: "引用",
      dataIndex: "config_count",
      width: 80,
      render: (v: number) =>
        v > 0 ? <Tag color="blue">{v} 项配置</Tag> : <Tag>0</Tag>,
    },
    {
      title: "更新于",
      dataIndex: "updated_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "操作",
      width: 200,
      render: (_: unknown, row: AdminLLMProfile) => (
        <Space>
          <a onClick={() => openEdit(row)}>编辑</a>
          <a onClick={() => onTest(row.id)}>测试</a>
          <a onClick={() => onDelete(row)} style={{ color: "#ff4d4f" }}>
            删除
          </a>
        </Space>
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
          LLM Profiles
        </h2>
        <Button type="primary" onClick={openCreate}>
          新建 Profile
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={false}
        size="small"
      />

      <Modal
        title={editing ? `编辑 — ${editing.name}` : "新建 Profile"}
        open={modalOpen}
        onOk={submit}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: "请输入唯一名称" }]}
          >
            <Input
              placeholder="dashscope-qwen / siliconflow / minimax-image"
              disabled={!!editing}
            />
          </Form.Item>
          <Form.Item
            name="provider"
            label="Provider (平台标签)"
            rules={[{ required: true }]}
          >
            <Select
              options={PROVIDER_OPTIONS.map((p) => ({ value: p, label: p }))}
              showSearch
            />
          </Form.Item>
          <Form.Item
            name="base_url"
            label="Base URL"
            rules={[{ required: true, type: "url" }]}
          >
            <Input placeholder="https://dashscope.aliyuncs.com/apps/anthropic" />
          </Form.Item>
          <Form.Item
            name="default_model_id"
            label="Default Model (可选,LLMConfig 行 model 留空时用)"
          >
            <Input placeholder="qwen3.5-plus / claude-opus-4-7" />
          </Form.Item>
          <Form.Item
            name="api_key"
            label={
              <Tooltip
                title={
                  editing?.api_key_set
                    ? "留空表示保持原值;输入新值会覆盖"
                    : "首次必填"
                }
              >
                API Key{" "}
                {editing?.api_key_set && <Tag color="green">已设</Tag>}
              </Tooltip>
            }
            rules={editing?.api_key_set ? [] : [{ required: true }]}
          >
            <Input.Password
              placeholder={
                editing?.api_key_set ? "(留空保持原值)" : "sk-..."
              }
            />
          </Form.Item>
          <Form.Item name="description" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
