import { useEffect, useState, useCallback } from "react";
import { Table, Input } from "antd";
import type { TablePaginationConfig, ColumnsType } from "antd/es/table";
import type { AxiosResponse } from "axios";
import type { PaginatedResponse, PageParams } from "../utils/api";

interface RelatedTableProps<T> {
  fetchFn: (params: PageParams) => Promise<AxiosResponse<PaginatedResponse<T>>>;
  filterKey: string;
  filterValue: string | number;
  columns: ColumnsType<T>;
  rowKey?: string;
  pageSize?: number;
  searchPlaceholder?: string;
}

export default function RelatedTable<T extends object>({
  fetchFn,
  filterKey,
  filterValue,
  columns,
  rowKey = "id",
  pageSize = 10,
  searchPlaceholder,
}: RelatedTableProps<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(
    (p: number, s: string) => {
      setLoading(true);
      const params: PageParams = {
        page: p,
        page_size: pageSize,
        search: s || undefined,
        [filterKey]: filterValue,
      };
      fetchFn(params)
        .then(({ data: res }) => {
          setData(res.results);
          setTotal(res.count);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [fetchFn, filterKey, filterValue, pageSize],
  );

  useEffect(() => {
    setPage(1);
    fetchData(1, search);
  }, [filterValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const p = pagination.current ?? 1;
    setPage(p);
    fetchData(p, search);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchData(1, value);
  };

  return (
    <>
      {searchPlaceholder && (
        <div style={{ marginBottom: 12 }}>
          <Input.Search
            placeholder={searchPlaceholder}
            allowClear
            onSearch={handleSearch}
            style={{ width: 260 }}
          />
        </div>
      )}
      <Table<T>
        rowKey={rowKey}
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize,
          showSizeChanger: false,
          showTotal: (t) => `共 ${t} 条`,
        }}
        onChange={handleTableChange}
        size="small"
      />
    </>
  );
}
