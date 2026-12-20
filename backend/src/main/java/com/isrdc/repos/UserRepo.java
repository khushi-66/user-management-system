package com.isrdc.repos;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.isrdc.entities.Role;
import com.isrdc.entities.User;

import jakarta.transaction.Transactional;

public interface UserRepo extends JpaRepository<User, Integer>{
  public User findByEmail(String email);
  public Optional<User> findById(Integer id);
  List<User> findByRole_RoleId(Integer roleId);
  public  void deleteById(Integer id);
  public Role findRoleByUserId(Integer id);
  @Modifying
  @Transactional
  @Query("UPDATE User u SET u.phone = :phone WHERE u.userId = :userId")
  void updatePhoneNumber(@Param("userId") Integer userId,
                         @Param("phone") String phone);
  
  long countByStatus(String status);
  @Query("""
		    SELECT u FROM User u
		    LEFT JOIN u.userProfile p
		    WHERE u.role.roleId = :roleId
		    AND (
		        :search IS NULL OR :search = ''
		        OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%'))
		        OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
		        OR LOWER(p.profession) LIKE LOWER(CONCAT('%', :search, '%'))
		    )
		    """)
		Page<User> searchUsersByRole(
		    @Param("roleId") Integer roleId,
		    @Param("search") String search,
		    Pageable pageable
		);
  
  @Modifying
  @Transactional
  @Query("UPDATE User u SET u.email = :email WHERE u.userId = :userId")
  void updateEmail(@Param("userId") Integer userId,
                   @Param("email") String email);
  public Object findByPhone(String phone);
}
