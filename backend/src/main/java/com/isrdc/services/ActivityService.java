package com.isrdc.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.isrdc.dtos.ActivityLogDto;
import com.isrdc.entities.ActivityLog;
import com.isrdc.entities.User;
import com.isrdc.repos.ActivityLogRepo;
import com.isrdc.repos.UserRepo;

@Service
public class ActivityService {

	@Autowired
	private ActivityLogRepo repo;
	@Autowired
	private UserRepo userRepo;
	public ArrayList<ActivityLogDto>  findAllActivitesByUser(Integer id) {
		ArrayList<ActivityLogDto>activites=new ArrayList<>();
		List<ActivityLog>act=repo.findAllByUserUserIdOrderByTimeDesc(id);
		
		for(int i=0;i<act.size();i++) {
			ActivityLog a=act.get(i);
			ActivityLogDto dto=new ActivityLogDto();
			BeanUtils.copyProperties(a, dto);
			activites.add(dto);
		}
		return activites;
		
	}
	
	public void createActivity(Integer id,String description,String action) {
		User user=userRepo.findById(id).get();
		ActivityLog activity=new ActivityLog();
		activity.setAction(action);
		activity.setDescription(description);
		activity.setTime(LocalDateTime.now());
		activity.setUser(user);
		repo.save(activity);
	}

}
