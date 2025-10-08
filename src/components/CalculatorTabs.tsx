import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Users } from 'lucide-react';
import IndividualCalculator from './IndividualCalculator';
import GroupCalculator from './GroupCalculator';
import { decodeDataFromUrl, hasSharedDataInUrl, sanitizeSharedData, clearSharedDataFromUrl } from '@/utils/urlSharing';
import type { ShareableIndividualData, ShareableGroupData } from '@/utils/urlSharing';

export default function CalculatorTabs() {
  const [activeTab, setActiveTab] = useState<'individual' | 'group'>('individual');
  const [sharedIndividualData, setSharedIndividualData] = useState<ShareableIndividualData | null>(null);
  const [sharedGroupData, setSharedGroupData] = useState<ShareableGroupData | null>(null);

  // Check for shared data in URL on component mount
  useEffect(() => {
    if (hasSharedDataInUrl()) {
      const sharedData = decodeDataFromUrl();
      
      if (sharedData) {
        try {
          // Sanitize the shared data for security
          const sanitizedData = sanitizeSharedData(sharedData.data, sharedData.type);
          
          if (sharedData.type === 'individual') {
            setSharedIndividualData(sanitizedData as ShareableIndividualData);
            setActiveTab('individual');
          } else if (sharedData.type === 'group') {
            setSharedGroupData(sanitizedData as ShareableGroupData);
            setActiveTab('group');
          }
          
          // Clear the URL parameters after loading the data
          clearSharedDataFromUrl();
        } catch (error) {
          console.error('Failed to process shared data:', error);
          // Clear invalid URL parameters
          clearSharedDataFromUrl();
        }
      }
    }
  }, []);

  return (
    <div className="p-4">
      <div className="max-w-6xl mx-auto">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'individual' | 'group')} className="w-full">
          <TabsList className="grid w-full h-fit grid-cols-2 mb-3 p-1.5">
            <TabsTrigger value="individual" className="h-full flex flex-row gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
              <User className="h-4 w-4" />
              Individual
            </TabsTrigger>
            <TabsTrigger value="group" className="h-full flex flex-row gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
              <Users className="h-4 w-4" />
              Group
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="individual">
            <IndividualCalculator sharedData={sharedIndividualData} />
          </TabsContent>

          <TabsContent value="group">
            <GroupCalculator sharedData={sharedGroupData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}