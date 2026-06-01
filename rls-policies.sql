-- RLS Policies for TLV Stays

-- Profiles: Users can view their own profile, admins can view all
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Public profile data readable"
  ON profiles FOR SELECT
  USING (true);

-- Properties: Public can view active properties, hosts can manage their own
CREATE POLICY "Active properties are public"
  ON properties FOR SELECT
  USING (status = 'active' OR host_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Hosts can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (host_id = auth.uid());

CREATE POLICY "Hosts can update their own properties"
  ON properties FOR UPDATE
  USING (host_id = auth.uid())
  WITH CHECK (host_id = auth.uid());

-- Bookings: Guests see their own, hosts see bookings for their properties, admins see all
CREATE POLICY "Guests can view their own bookings"
  ON bookings FOR SELECT
  USING (guest_id = auth.uid() OR host_id = (
    SELECT host_id FROM properties WHERE id = property_id
  ) AND (SELECT id FROM profiles WHERE id = auth.uid() AND role = 'host') IS NOT NULL OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Guests can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (guest_id = auth.uid());

CREATE POLICY "Guests can update their own bookings"
  ON bookings FOR UPDATE
  USING (guest_id = auth.uid())
  WITH CHECK (guest_id = auth.uid());

-- Payments: Guests see their payments, hosts see payments for their properties, admins see all
CREATE POLICY "Users can view payments related to their bookings"
  ON payments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM bookings WHERE id = booking_id AND (
      guest_id = auth.uid() OR EXISTS (
        SELECT 1 FROM properties WHERE id = bookings.property_id AND host_id = auth.uid()
      )
    )
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Reviews: Public can view, users can create their own
CREATE POLICY "Reviews are public"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews for their bookings"
  ON reviews FOR INSERT
  WITH CHECK (reviewer_id = auth.uid() AND EXISTS (
    SELECT 1 FROM bookings WHERE id = booking_id AND guest_id = auth.uid()
  ));

-- Availability Calendar: Hosts can manage their property's calendar
CREATE POLICY "Hosts can manage their property availability"
  ON availability_calendar FOR ALL
  USING (EXISTS (
    SELECT 1 FROM properties WHERE id = property_id AND host_id = auth.uid()
  ));

CREATE POLICY "Public can view availability"
  ON availability_calendar FOR SELECT
  USING (true);

-- Cashback Redemptions: Users can view their own, admins can view all
CREATE POLICY "Users can view their own cashback redemptions"
  ON cashback_redemptions FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can create their own cashback redemptions"
  ON cashback_redemptions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own cashback redemptions"
  ON cashback_redemptions FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid());
