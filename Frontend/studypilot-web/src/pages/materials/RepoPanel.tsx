import { Fragment, useRef, useState, type ChangeEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  ChevronRight,
  Download,
  File as FileIcon,
  Folder as FolderIcon,
  FolderPlus,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import {
  createRepoFolder,
  deleteRepoNode,
  downloadRepoFile,
  getRepoBreadcrumb,
  listRepoChildren,
  uploadRepoFile,
} from '@/api/repo';
import type { BreadcrumbItem, FileNodeView } from '@/types/repo';
import { cn } from '@/lib/utils';

const MAX_SIZE = 100 * 1024 * 1024;

const folderSchema = z.object({
  name: z.string().trim().min(1, '名称不能为空').max(255, '名称最长 255 个字符'),
});
type FolderForm = z.infer<typeof folderSchema>;

function formatSize(bytes?: number) {
  if (bytes == null) return '-';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function formatDate(s?: string) {
  if (!s) return '';
  return new Date(s).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

const ROOT_BREADCRUMB: BreadcrumbItem[] = [{ id: null, name: '资料库' }];

export default function RepoPanel() {
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const queryClient = useQueryClient();
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FileNodeView | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const folderForm = useForm<FolderForm>({
    resolver: zodResolver(folderSchema),
    defaultValues: { name: '' },
  });

  const childrenQuery = useQuery({
    queryKey: ['repo-children', currentId],
    queryFn: () => listRepoChildren(currentId),
  });

  const breadcrumbQuery = useQuery({
    queryKey: ['repo-breadcrumb', currentId],
    queryFn: () =>
      currentId == null
        ? Promise.resolve(ROOT_BREADCRUMB)
        : getRepoBreadcrumb(currentId),
    initialData: currentId == null ? ROOT_BREADCRUMB : undefined,
  });

  const createFolderMutation = useMutation({
    mutationFn: (name: string) => createRepoFolder({ parentId: currentId, name }),
    onSuccess: () => {
      toast.success('文件夹已创建');
      setFolderDialogOpen(false);
      folderForm.reset();
      queryClient.invalidateQueries({ queryKey: ['repo-children', currentId] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadRepoFile(currentId, file),
    onSuccess: (node) => {
      toast.success(`${node.name} 上传完成`);
      queryClient.invalidateQueries({ queryKey: ['repo-children', currentId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteRepoNode(id),
    onSuccess: () => {
      toast.success('已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['repo-children', currentId] });
    },
  });

  const handlePickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_SIZE) {
      toast.error('文件大小不能超过 100MB');
      return;
    }
    uploadMutation.mutate(file);
  };

  const handleDownload = async (node: FileNodeView) => {
    try {
      await downloadRepoFile(node.id, node.name);
    } catch (e) {
      toast.error((e as Error).message || '下载失败');
    }
  };

  const handleOpen = (node: FileNodeView) => {
    if (node.nodeType === 'folder') setCurrentId(node.id);
  };

  const items = childrenQuery.data ?? [];
  const breadcrumb = breadcrumbQuery.data ?? ROOT_BREADCRUMB;

  return (
    <div>
      {/* Breadcrumb + Actions */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          {breadcrumb.map((b, i) => {
            const last = i === breadcrumb.length - 1;
            return (
              <Fragment key={`${b.id ?? 'root'}-${i}`}>
                <button
                  type="button"
                  onClick={() => !last && setCurrentId(b.id)}
                  disabled={last}
                  className={cn(
                    'rounded px-1.5 py-0.5 transition-colors',
                    last
                      ? 'cursor-default font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {b.name}
                </button>
                {!last && <ChevronRight className="size-3.5 text-muted-foreground/60" />}
              </Fragment>
            );
          })}
        </nav>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setFolderDialogOpen(true)}>
              <FolderPlus className="mr-1.5 size-4" />
              新建文件夹
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="mr-1.5 size-4 animate-spin" />
              ) : (
                <Upload className="mr-1.5 size-4" />
              )}
              上传文件
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={handlePickFile}
            />
          </div>
        )}
      </div>

      {/* List */}
      {childrenQuery.isLoading ? (
        <LoadingSpinner text="加载中..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="此目录为空"
          description={isAdmin ? '通过上方按钮新建文件夹或上传文件' : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-md border">
          {/* Header */}
          <div className="grid grid-cols-12 gap-3 border-b bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground">
            <div className="col-span-6">名称</div>
            <div className="col-span-2">大小</div>
            <div className="col-span-3">修改时间</div>
            <div className="col-span-1 text-right">操作</div>
          </div>

          {items.map((n) => (
            <NodeRow
              key={n.id}
              node={n}
              isAdmin={isAdmin}
              busy={
                deleteMutation.isPending && deleteMutation.variables === n.id
              }
              onOpen={() => handleOpen(n)}
              onDownload={() => handleDownload(n)}
              onDelete={() => setDeleteTarget(n)}
            />
          ))}
        </div>
      )}

      {/* Create folder dialog */}
      <Dialog
        open={folderDialogOpen}
        onOpenChange={(o) => {
          setFolderDialogOpen(o);
          if (!o) folderForm.reset();
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>新建文件夹</DialogTitle>
            <DialogDescription>
              在「{breadcrumb[breadcrumb.length - 1]?.name}」下新建一个文件夹
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={folderForm.handleSubmit((d) =>
              createFolderMutation.mutate(d.name.trim()),
            )}
            className="space-y-3"
          >
            <div className="space-y-1.5">
              <Label>名称</Label>
              <Input
                autoFocus
                placeholder="例如：教学课件"
                {...folderForm.register('name')}
              />
              {folderForm.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {folderForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFolderDialogOpen(false)}
              >
                取消
              </Button>
              <Button type="submit" disabled={createFolderMutation.isPending}>
                {createFolderMutation.isPending && (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                )}
                创建
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              {deleteTarget?.nodeType === 'folder'
                ? `将级联删除文件夹「${deleteTarget?.name}」及其下全部内容，此操作不可撤销。`
                : `将删除文件「${deleteTarget?.name}」，此操作不可撤销。`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 size-4 animate-spin" />
              )}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface RowProps {
  node: FileNodeView;
  isAdmin: boolean;
  busy: boolean;
  onOpen: () => void;
  onDownload: () => void;
  onDelete: () => void;
}

function NodeRow({ node, isAdmin, busy, onOpen, onDownload, onDelete }: RowProps) {
  const isFolder = node.nodeType === 'folder';
  return (
    <div
      className={cn(
        'group grid grid-cols-12 items-center gap-3 border-b px-4 py-2.5 text-sm last:border-b-0 transition-colors',
        isFolder ? 'cursor-pointer hover:bg-muted/40' : 'hover:bg-muted/40',
      )}
      onClick={() => isFolder && onOpen()}
    >
      <div className="col-span-6 flex items-center gap-2 truncate">
        {isFolder ? (
          <FolderIcon className="size-4 shrink-0 text-primary" />
        ) : (
          <FileIcon className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate">{node.name}</span>
      </div>
      <div className="col-span-2 text-muted-foreground">
        {isFolder ? '-' : formatSize(node.sizeBytes)}
      </div>
      <div className="col-span-3 text-muted-foreground">
        {formatDate(node.updatedAt ?? node.createdAt)}
      </div>
      <div
        className="col-span-1 flex items-center justify-end gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        {!isFolder && (
          <Button
            variant="ghost"
            size="icon"
            className="size-7 opacity-0 group-hover:opacity-100"
            onClick={onDownload}
            title="下载"
          >
            <Download className="size-4" />
          </Button>
        )}
        {isAdmin && (
          <Button
            variant="ghost"
            size="icon"
            className="size-7 opacity-0 group-hover:opacity-100"
            disabled={busy}
            onClick={onDelete}
            title="删除"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4 text-destructive" />
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
