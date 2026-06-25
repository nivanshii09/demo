import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, ChevronLeft, ChevronRight, Trash2, Download } from 'lucide-react';

export default function DataTable({
  data = [],
  columns = [],
  searchPlaceholder = 'Search...',
  onSearch,
  onDelete,
  onBulkDelete,
  onExport,
  pageSize = 10,
  loading = false,
  actions
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState([]);

  const filtered = data.filter(item =>
    !search || columns.some(col => {
      const val = item[col.key];
      return val && String(val).toLowerCase().includes(search.toLowerCase());
    })
  );

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const toggleAll = () => {
    if (selected.length === paged.length) setSelected([]);
    else setSelected(paged.map(r => r.id));
  };

  const toggleOne = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          {selected.length > 0 && onBulkDelete && (
            <Button variant="destructive" size="sm" onClick={() => { onBulkDelete(selected); setSelected([]); }}>
              <Trash2 className="w-4 h-4 mr-1" /> Delete ({selected.length})
            </Button>
          )}
          {onExport && (
            <Button variant="outline" size="sm" onClick={() => onExport(filtered)}>
              <Download className="w-4 h-4 mr-1" /> Export CSV
            </Button>
          )}
        </div>
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {onBulkDelete && (
                <TableHead className="w-12">
                  <Checkbox checked={selected.length === paged.length && paged.length > 0} onCheckedChange={toggleAll} />
                </TableHead>
              )}
              {columns.map(col => (
                <TableHead key={col.key} className="font-heading font-semibold text-xs uppercase tracking-wider">{col.label}</TableHead>
              ))}
              {actions && <TableHead className="text-right font-heading font-semibold text-xs uppercase tracking-wider">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={columns.length + (actions ? 1 : 0) + (onBulkDelete ? 1 : 0)} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : paged.length === 0 ? (
              <TableRow><TableCell colSpan={columns.length + (actions ? 1 : 0) + (onBulkDelete ? 1 : 0)} className="text-center py-8 text-muted-foreground">No data found</TableCell></TableRow>
            ) : paged.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/30 transition-colors">
                {onBulkDelete && (
                  <TableCell><Checkbox checked={selected.includes(row.id)} onCheckedChange={() => toggleOne(row.id)} /></TableCell>
                )}
                {columns.map(col => (
                  <TableCell key={col.key}>{col.render ? col.render(row[col.key], row) : row[col.key]}</TableCell>
                ))}
                {actions && <TableCell className="text-right">{actions(row)}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm px-3 font-medium">{page + 1} / {totalPages}</span>
            <Button variant="outline" size="icon" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}