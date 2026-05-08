import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  Modal,
  Input,
  Select,
  Switch,
  Form,
  message,
  Space,
  Tooltip,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import {
  getLLMConfigs,
  createLLMConfig,
  updateLLMConfig,
  deleteLLMConfig,
  testLLMConfig,
  getLLMProfiles,
  type AdminLLMConfig,
  type AdminLLMProfile,
} from "../utils/api";

const PURPOSE_LABELS: Record<string, string> = {
  chat: "主页 Chat",
  suggest_agents: "Agent 推荐",
  delivery_analyzer: "验收交付分析",
  coupling_estimator: "耦合度估算",
  acceptance_scoring: "验收打分",
  agent_embedding: "Agent Embedding",
  image_generation: "图片生成",
  sandbox_claude_code: "Sandbox Claude Code",
  container_agent: "Container Agent",
};

const PROVIDER_OPTIONS = [
  "dashscope",
  "anthropic",
  "openai",
  "openai_compatible",
  "siliconflow",
  "minimax",
  "zhipu",
];

export default function LLMConfigs() {
  const [data, setData] = useState<AdminLLMConfig[]>([]);
  const [profiles, setProfiles] = useState<AdminLLMProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminLLMConfig | null>(null);
  const [form] = Form.useForm();
  const selectedProfileId = Form.useWatch("profile", form);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      getLLMConfigs({ page: 1 }),
      getLLMProfiles({ page: 1 }),
    ])
      .then(([cfgRes, profRes]) => {
        setData(cfgRes.data.results);
        setProfiles(profRes.data.results);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ is_active: true });
    setModalOpen(true);
  };

  const openEdit = (row: AdminLLMConfig) => {
    setEditing(row);
    form.setFieldsValue({
      purpose: row.purpose,
      profile: row.profile,
      provider: row.provider,
      base_url: row.base_url,
      model_id: row.model_id,
      is_active: row.is_active,
      description: row.description,
      api_key: "", // never prefill
    });
    setModalOpen(true);
  };

  const submit = async () => {
    const vals = await form.validateFields();
    try {
      if (editing) {
        await updateLLMConfig(editing.id, vals);
        message.success("已更新");
      } else {
        await createLLMConfig(vals);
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
      const { data: res } = await testLLMConfig(id);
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

  const onDelete = (id: number) => {
    Modal.confirm({
      title: "确认删除该 LLM 配置?",
      content: "删除后将回退到 Secret/.env fallback 链。",
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        await deleteLLMConfig(id);
        message.success("已删除");
        fetchData();
      },
    });
  };

  const columns: ColumnsType<AdminLLMConfig> = [
    {
      title: "用途",
      dataIndex: "purpose",
      width: 160,
      render: (v: string) => (
        <Tag color="blue">{PURPOSE_LABELS[v] ?? v}</Tag>
      ),
    },
    {
      title: "Profile",
      dataIndex: "profile_name",
      width: 160,
      render: (v: string | null) =>
        v ? <Tag color="purple">{v}</Tag> : <Tag>独立配置</Tag>,
    },
    {
      title: "Provider",
      dataIndex: "provider",
      width: 110,
      render: (v: string) => v || <span style={{ color: "#999" }}>(随 profile)</span>,
    },
    { title: "Model", dataIndex: "model_id", ellipsis: true, width: 200, render: (v: string) => v || <span style={{ color: "#999" }}>(随 profile)</span> },
    { title: "Base URL", dataIndex: "base_url", ellipsis: true, render: (v: string) => v || <span style={{ color: "#999" }}>(随 profile)</span> },
    {
      title: "Key",
      dataIndex: "api_key_set",
      width: 70,
      render: (v: boolean, row: AdminLLMConfig) =>
        v ? <Tag color="green">已设</Tag> : (row.profile ? <Tag color="cyan">随 profile</Tag> : <Tag color="red">未设</Tag>),
    },
    {
      title: "启用",
      dataIndex: "is_active",
      width: 70,
      render: (v: boolean) =>
        v ? <Tag color="green">是</Tag> : <Tag>否</Tag>,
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
      render: (_: unknown, row: AdminLLMConfig) => (
        <Space>
          <a onClick={() => openEdit(row)}>编辑</a>
          <a onClick={() => onTest(row.id)}>测试</a>
          <a onClick={() => onDelete(row.id)} style={{ color: "#ff4d4f" }}>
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
          LLM 配置
        </h2>
        <Button type="primary" onClick={openCreate}>
          新建配置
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
        title={
          editing
            ? `编辑 — ${PURPOSE_LABELS[editing.purpose] ?? editing.purpose}`
            : "新建 LLM 配置"
        }
        open={modalOpen}
        onOk={submit}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="purpose" label="用途" rules={[{ required: true }]}>
            <Select
              disabled={!!editing}
              options={Object.entries(PURPOSE_LABELS).map(([k, v]) => ({
                value: k,
                label: `${v} (${k})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="profile"
            label="绑定 Profile (推荐)"
            tooltip="选了 profile 后,下面的 Provider/URL/Key 字段都可以留空,缺省走 profile;填了就覆盖 profile。"
          >
            <Select
              allowClear
              placeholder="独立配置(留空)"
              options={profiles.map((p) => ({
                value: p.id,
                label: `${p.name} — ${p.provider}`,
              }))}
            />
          </Form.Item>
          {selectedProfileId && (
            <div
              style={{
                background: "#fafafa",
                padding: 12,
                borderRadius: 4,
                marginBottom: 12,
                fontSize: 12,
                color: "#666",
              }}
            >
              已绑定 profile;以下字段**留空跟 profile**,**填值则覆盖 profile**。
            </div>
          )}
          <Form.Item
            name="provider"
            label={selectedProfileId ? "Provider 覆盖(可选)" : "Provider"}
            rules={selectedProfileId ? [] : [{ required: true }]}
          >
            <Select
              options={PROVIDER_OPTIONS.map((p) => ({ value: p, label: p }))}
              showSearch
              allowClear={!!selectedProfileId}
              placeholder={selectedProfileId ? "(随 profile)" : undefined}
            />
          </Form.Item>
          <Form.Item
            name="base_url"
            label={selectedProfileId ? "Base URL 覆盖(可选)" : "Base URL"}
            rules={
              selectedProfileId ? [{ type: "url" }] : [{ required: true, type: "url" }]
            }
          >
            <Input placeholder={selectedProfileId ? "(随 profile)" : "https://..."} />
          </Form.Item>
          <Form.Item
            name="model_id"
            label="Model (留空走 profile.default_model_id)"
          >
            <Input placeholder="qwen3.5-plus / claude-opus-4-7 / BAAI/bge-large-zh-v1.5" />
          </Form.Item>
          <Form.Item
            name="api_key"
            label={
              <Tooltip
                title={
                  selectedProfileId
                    ? "留空表示用 profile 的 key;填了则覆盖 profile"
                    : editing?.api_key_set
                    ? "留空表示保持原值;输入新值会覆盖"
                    : "首次必填"
                }
              >
                API Key{" "}
                {editing?.api_key_set && <Tag color="green">已设</Tag>}
              </Tooltip>
            }
            rules={
              selectedProfileId || editing?.api_key_set
                ? []
                : [{ required: true }]
            }
          >
            <Input.Password
              placeholder={
                selectedProfileId
                  ? "(留空走 profile)"
                  : editing?.api_key_set
                  ? "(留空保持原值)"
                  : "sk-..."
              }
            />
          </Form.Item>
          <Form.Item name="is_active" label="启用" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="description" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
