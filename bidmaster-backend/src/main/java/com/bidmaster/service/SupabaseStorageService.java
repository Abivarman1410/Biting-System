package com.bidmaster.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
public class SupabaseStorageService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.anon-key}")
    private String anonKey;

    public String uploadImage(MultipartFile file) {
        String filename = UUID.randomUUID() + "-" + file.getOriginalFilename();
        if (supabaseUrl.equals("YOUR_SUPABASE_URL")) {
            return "https://mock-supabase-url.com/storage/v1/object/public/bidmaster-images/" + filename;
        }

        // Real upload logic goes here using RestTemplate or WebClient
        return supabaseUrl + "/storage/v1/object/public/bidmaster-images/" + filename;
    }
}
