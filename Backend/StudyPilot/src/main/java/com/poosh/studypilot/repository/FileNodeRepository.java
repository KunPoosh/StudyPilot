package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.FileNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FileNodeRepository extends JpaRepository<FileNode, Long> {

    @Query("""
            SELECT n FROM FileNode n
            WHERE n.parentId IS NULL AND n.deletedAt IS NULL
            ORDER BY CASE n.nodeType WHEN 'folder' THEN 0 ELSE 1 END, n.name
            """)
    List<FileNode> findRootChildren();

    @Query("""
            SELECT n FROM FileNode n
            WHERE n.parentId = :parentId AND n.deletedAt IS NULL
            ORDER BY CASE n.nodeType WHEN 'folder' THEN 0 ELSE 1 END, n.name
            """)
    List<FileNode> findChildren(@Param("parentId") Long parentId);

    Optional<FileNode> findByIdAndDeletedAtIsNull(Long id);

    @Query("""
            SELECT COUNT(n) > 0 FROM FileNode n
            WHERE n.name = :name
              AND n.deletedAt IS NULL
              AND ((:parentId IS NULL AND n.parentId IS NULL)
                OR n.parentId = :parentId)
            """)
    boolean existsActiveSibling(@Param("parentId") Long parentId, @Param("name") String name);

    /**
     * 递归找某个文件夹下所有后代（含自身），用于级联删除。
     */
    @Query(value = """
            WITH RECURSIVE descendants AS (
                SELECT * FROM file_node WHERE id = :rootId AND deleted_at IS NULL
                UNION ALL
                SELECT c.* FROM file_node c
                JOIN descendants d ON c.parent_id = d.id
                WHERE c.deleted_at IS NULL
            )
            SELECT * FROM descendants
            """, nativeQuery = true)
    List<FileNode> findDescendantsIncludingSelf(@Param("rootId") Long rootId);
}
